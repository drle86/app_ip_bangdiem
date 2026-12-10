'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const file of ['calculation-engine.js','blood-gas-engine.js','antimicrobial-tools.js','data-tinhlieu.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
}
const run=vm.runInContext('calcRun',ctx);
const find=id=>vm.runInContext('DATA_TINH_LIEU',ctx).find(item=>item.id===id);
const calc=(id,input)=>run(find(id),input,{explicit:true});
const values=report=>Array.from(report.results,r=>r.value);
let pass=0,fail=0;
function test(name,fn){
  try{fn();++pass;console.log('PASS:',name)}
  catch(error){++fail;console.error('FAIL:',name,error.message)}
}
const tb={age:36,weight:8,regimen:'A2',form:'Lao phổi',method:'FDC theo bảng',susceptible:'Đã xác nhận'};
for(const [weight,tablets,firstMg] of [[4,1,50],[7.99,1,50],[8,2,100],[12,3,150],[16,4,200],
  [24.99,4,200],[25,2,150],[30,3,225],[35,4,300],[50,4,300]]){
  test('TB FDC '+weight+' kg',()=>{
    const r=calc('tb-pediatric',{...tb,weight});
    assert.equal(r.status,'ok');assert.deepEqual(values(r).slice(0,2),[tablets,firstMg]);
  });
}
test('TB requires matching form, selected regimen and age',()=>{
  for(const patch of [{age:2},{age:192},{weight:3.99},{weight:65},{regimen:'A2a'},{regimen:'B2a'},
    {regimen:'B2',form:'Lao hệ thần kinh trung ương'},{form:'Khác hoặc nghi kháng thuốc'}]){
    assert.equal(calc('tb-pediatric',{...tb,...patch}).status,'error');
  }
  assert.match(calc('tb-pediatric',{...tb,regimen:'B2',form:'Lao xương khớp'}).steps[0],/12 tháng/);
  const reference=calc('tb-pediatric',{...tb,method:'Liều tham chiếu từng hoạt chất'});
  assert.deepEqual(values(reference).slice(0,4),[80,10,120,15]);
  assert.equal(calc('tb-pediatric',{...tb,susceptible:''}).status,'missing');
});
const iv={route:'Tĩnh mạch',age:36,weight:40,renal:'Đã xác nhận',ivDose:75000};
test('IV 40 kg, per-dose and daily units',()=>{
  const r=calc('colistin',iv);
  assert.deepEqual(values(r),[1000000,1,3,8]);
  assert.deepEqual(values(calc('colistin',{...iv,ivDose:150000})),[2000000,2,6,8]);
  assert.equal(calc('colistin',{...iv,weight:40.001}).status,'error');
  assert.equal(calc('colistin',{...iv,renal:''}).status,'missing');
  for(const ivDose of [74999,150001,-1,0,Infinity])assert.equal(calc('colistin',{...iv,ivDose}).status,'invalid');
});
test('Neb at exact age boundary and daily cap',()=>{
  const neb={route:'Khí dung',age:23.99,nebDose:1,frequency:2};
  assert.deepEqual(values(calc('colistin',neb)),[1,2,2]);
  assert.equal(calc('colistin',{...neb,age:24}).status,'error');
  assert.equal(calc('colistin',{...neb,frequency:3}).status,'error');
  assert.deepEqual(values(calc('colistin',{...neb,age:24.01,nebDose:2,frequency:3})),[2,6,6]);
});
test('Colistin conversion displays distinct bases',()=>{
  const convert=vm.runInContext('colistinUnitReference',ctx);
  assert.equal(convert(1).iu,1000000);
  assert.equal(convert(1).cba,33);
  assert.equal(convert(1).cms,80);
});
const amb={age:60,weight:18,form:'Liposomal',indication:'Điều trị kinh nghiệm sốt giảm bạch cầu trung tính',
  product:'Đã xác nhận',vial:50,dose:3,concentration:2,minutes:120};
test('Liposomal distinguishes vials, withdrawal, final volume and rate',()=>{
  assert.deepEqual(values(calc('amphotericin-b',amb)),[54,2,12,4,13.5,27,2,120,13.5]);
  assert.equal(calc('amphotericin-b',{...amb,weight:16}).results[1].value,1);
  assert.equal(calc('amphotericin-b',{...amb,weight:17}).results[1].value,2);
  for(const patch of [{form:'ABLC'},{form:'Deoxycholate'},{age:0},{age:204}]){
    assert.equal(calc('amphotericin-b',{...amb,...patch}).status,'error');
  }
  for(const patch of [{concentration:0.5},{concentration:2.1},{vial:100},{minutes:60},{weight:0},{dose:-1}]){
    assert.equal(calc('amphotericin-b',{...amb,...patch}).status,'invalid');
  }
  assert.equal(calc('amphotericin-b',{...amb,product:''}).status,'missing');
});
console.log('ANTIMICROBIAL TEST SUMMARY');
console.log('PASS:',pass);
console.log('FAIL:',fail);
process.exitCode=fail?1:0;
