'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
const run = code=>vm.runInContext(code,context);
for (const file of ['config.js','drug-engine.js','data-thuoc.js']) run(fs.readFileSync(file,'utf8'));
const {drugs,groups,validateCatalog,validateRegimen,items,search,groupList} = run(`({
  drugs:DRUG_CANDIDATES,groups:DRUG_GROUPS,validateCatalog:validateDrugCatalog,
  validateRegimen:validateDrugRegimen,items:drugLibraryItems(DRUG_CANDIDATES,DRUG_GROUPS),
  search:searchAllProjects,groupList:groupListItems
})`);
let pass=0, fail=0;
function test(name,fn) {
  try { fn(); pass++; console.log('PASS:',name); }
  catch (error) { fail++; console.error('FAIL:',name,error.message); }
}
const find = id=>drugs.find(drug=>drug.id===id);
test('Danh mục 250 ứng viên có ID và danh tính duy nhất',()=>{
  assert.equal(drugs.length,250);
  assert.equal(validateCatalog(drugs,groups).length,0);
});
test('Phát hiện ID, danh tính và nhóm không hợp lệ',()=>{
  const drug=drugs[0];
  const errors=validateCatalog([...drugs,{...drug,inn:drug.inn.toLowerCase(),primaryGroupId:'invalid'}],groups);
  assert.equal(errors.length,3);
});
for (const [query,id] of [
  ['ceftriaxone','ceftriaxone'],['rocephin','ceftriaxone'],['natri clorid','sodium-chloride'],
  ['Natri clorid','sodium-chloride'],['noradrenaline','norepinephrine'],['Adrenalin','epinephrine'],
  ['Acid para-aminosalicylic','aminosalicylic-acid'],['amBisome','amphotericin-b'],['CMS','colistimethate-sodium']
]) {
  test('Tìm '+query,()=>assert.ok(search(query,{thuoc:items}).some(row=>row.item.id===id)));
}
test('Nhóm ưu tiên và nhóm phụ giữ một bản ghi mỗi thuốc',()=>{
  const grouped=groupList('thuoc',items);
  assert.equal(grouped[0].id,'penicillin');
  assert.equal(grouped.at(-1).id,'fluids');
  assert.equal(grouped.flatMap(group=>group.items).length,250);
  assert.equal(find('daptomycin').primaryGroupId,'glycopeptide');
  assert.equal(find('daptomycin').pharmacologicalClass,'Lipopeptide');
  assert.ok(find('linezolid').secondaryGroupIds.includes('tb'));
});
test('Không đưa chín thuốc bị rút khỏi ưu tiên vào ứng viên b1',()=>{
  for (const id of ['procaine-penicillin-g','phenoxymethylpenicillin','flucloxacillin','cefalotin',
    'cefamandole','cefotiam','cefotetan','netilmicin','kanamycin']) assert.equal(find(id),undefined);
});
test('Phân biệt CMS theo đường dùng, Polymyxin B, và bốn dạng amphotericin',()=>{
  assert.equal(find('colistimethate-sodium').formulations.length,2);
  assert.ok(find('polymyxin-b'));
  assert.equal(new Set(find('amphotericin-b').formulations.map(form=>form.id)).size,4);
});
test('Ứng viên không có liều, vẫn unvalidated và không mang trường chuyển tính liều',()=>{
  assert.ok(drugs.every(drug=>drug.regimens.length===0 && drug.reviewStatus==='candidate' &&
    drug.clinical==='unvalidated' && !drug.calculatorId));
});
const amount={value:1,unit:'mg',basis:'per-dose',normalizedBy:'fixed'};
const fixture={
  source:{title:'Synthetic schema fixture',publisher:'Test',year:2026,version:'fixture',locator:'A',documentId:'test'},
  indication:'Synthetic test',route:'test',evidenceLimit:'Test only',
  approval:{jurisdiction:'Test',status:'unknown'},offLabel:'unknown',reviewStatus:'draft',
  age:{min:0,max:2,unit:'year',includeMin:true,includeMax:false},dose:{min:amount}
};
test('Kiểm tra cấu trúc mẫu giả lập có nguồn',()=>assert.equal(validateRegimen(fixture).length,0));
test('Nguồn, phạm vi phê duyệt và giới hạn tuổi bắt buộc',()=>{
  assert.ok(validateRegimen({...fixture,source:null}).includes('source'));
  assert.ok(validateRegimen({...fixture,approval:null}).includes('scope'));
  assert.ok(validateRegimen({...fixture,age:{...fixture.age,min:3}}).includes('age'));
  assert.ok(validateRegimen({...fixture,age:{...fixture.age,unit:'week'}}).includes('age'));
});
test('Đơn vị và giới hạn theo lần/ngày không hoán đổi',()=>{
  assert.ok(validateRegimen({...fixture,maxPerDay:amount}).includes('maxPerDay'));
  assert.ok(validateRegimen({...fixture,maxPerDose:{...amount,unit:'lb'}}).includes('maxPerDose'));
  assert.ok(validateRegimen({...fixture,dose:{min:amount,max:{...amount,basis:'per-day'}}}).includes('dose'));
});
test('CMS và CBA, thành phần và tổng lượng là các cơ sở riêng',()=>{
  assert.ok(validateRegimen({...fixture,dose:{min:{...amount,quantityKind:'cms-iu'}}}).includes('dose'));
  assert.ok(validateRegimen({...fixture,dose:{min:{...amount,quantityKind:'ingredient'}}}).includes('dose'));
  assert.ok(validateRegimen({...fixture,dose:{min:{...amount,quantityKind:'cms-mass'},
    max:{...amount,quantityKind:'cba-mass'}}}).includes('dose'));
});
test('Các chiều tra cứu chuyên biệt phải có cấu trúc rõ',()=>{
  assert.equal(validateRegimen({...fixture,formulationId:'example',phase:'loading',
    interval:{value:1,unit:'day'},infusionTime:{value:1,unit:'hour'},
    renalAdjustment:{condition:'fixture'},dialysis:{modality:'fixture'},
    protocol:{id:'fixture',version:'1'},corticoidPurpose:'stress'}).length,0);
  assert.equal(Array.from(validateRegimen({...fixture,phase:'other',interval:{value:0,unit:'day'},
    formulationId:'',infusionTime:{value:1,unit:'kg'},renalAdjustment:{},dialysis:{},
    protocol:{id:'fixture'},corticoidPurpose:'other'})).sort().join(','),
    'corticoidPurpose,dialysis,formulationId,infusionTime,interval,phase,protocol,renalAdjustment');
});
console.log('DRUG TEST SUMMARY');
console.log('PASS:',pass);
console.log('FAIL:',fail);
process.exitCode=fail ? 1 : 0;
