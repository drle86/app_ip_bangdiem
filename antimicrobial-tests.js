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
  for(const patch of [{age:2},{age:192},{weight:3.99},{weight:65},{regimen:'B2a'},
    {regimen:'B2',form:'Lao hệ thần kinh trung ương'},{form:'Khác hoặc nghi kháng thuốc'}]){
    assert.equal(calc('tb-pediatric',{...tb,...patch}).status,'error');
  }
  assert.match(calc('tb-pediatric',{...tb,regimen:'B2',form:'Lao xương khớp'}).steps[0],/12 tháng/);
  const reference=calc('tb-pediatric',{...tb,method:'Liều tham chiếu từng hoạt chất'});
  assert.deepEqual(values(reference).slice(0,4),[80,10,120,15]);
  assert.equal(calc('tb-pediatric',{...tb,susceptible:''}).status,'missing');
});
test('A2a has HRZE for two months and only H/R for two months',()=>{
  const a2a={...tb,regimen:'A2a',form:'Thể không nặng đang xem xét A2a',
    a2aImaging:'Đã xác nhận',a2aMicrobiology:'Đã xác nhận',a2aClinical:'Đã xác nhận'};
  for(const method of ['FDC theo bảng','Liều tham chiếu từng hoạt chất']){
    const report=calc('tb-pediatric',{...a2a,method});
    assert.equal(report.status,'ok');
    assert.match(report.steps[0],/Tấn công 2 tháng; duy trì 2 tháng; tổng 4 tháng/);
    assert.match(report.steps[1],/đã được chủ dự án duyệt sau khi tham vấn chuyên gia lao/);
    assert.match(report.steps[1],/Tấn công: H, R, Z, E\. Duy trì: R, H\./);
    const agents=phase=>Array.from(report.results.filter(r=>r.label.startsWith(phase)&&r.unit==='mg/ngày'),r=>r.label.at(-1));
    assert.deepEqual(agents('Tấn công'),['H','R','Z','E']);
    assert.deepEqual(agents('Duy trì'),['H','R']);
    assert.ok(!report.results.some(r=>r.label.startsWith('Duy trì')&&/ · [EZ]/.test(r.label)));
  }
  for(const field of ['susceptible','a2aImaging','a2aMicrobiology','a2aClinical']){
    assert.equal(calc('tb-pediatric',{...a2a,[field]:''}).status,'missing');
  }
  for(const patch of [{form:'Lao phổi'},{age:2.99},{age:192},{weight:3.99}]){
    assert.equal(calc('tb-pediatric',{...a2a,...patch}).status,'error');
  }
  assert.equal(calc('tb-pediatric',{...a2a,age:3}).status,'ok');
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
test('Neb restricts age to strictly more than 24 months',()=>{
  const neb={route:'Khí dung',age:24.01,nebDose:1,frequency:2};
  for(const age of [0,23.99,24]){
    assert.equal(calc('colistin',{...neb,age}).status,'error');
    assert.match(find('colistin').scopeError({...neb,age}),/Ngoài phạm vi hỗ trợ/);
  }
  assert.equal(find('colistin').scopeError(neb),undefined);
  assert.equal(find('colistin').scopeError({...neb,...iv,age:24}),undefined);
  assert.deepEqual(values(calc('colistin',neb)),[1,2,6]);
  assert.deepEqual(values(calc('colistin',{...neb,nebDose:2,frequency:3})),[2,6,6]);
  for(const nebDose of [0.99,2.01])assert.equal(calc('colistin',{...neb,nebDose}).status,'error');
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
  assert.deepEqual(values(calc('amphotericin-b',amb)),[54,2,12,4,13.5,27,13.5,2,120,13.5]);
  assert.equal(calc('amphotericin-b',{...amb,weight:16}).results[1].value,1);
  assert.equal(calc('amphotericin-b',{...amb,weight:17}).results[1].value,2);
  for(const patch of [{form:'ABLC'},{form:'Deoxycholate'},{age:0},{age:204}]){
    assert.equal(calc('amphotericin-b',{...amb,...patch}).status,'error');
  }
  for(const patch of [{concentration:0.19},{concentration:2.1},{vial:100},{minutes:60},{weight:0},{dose:-1}]){
    assert.equal(calc('amphotericin-b',{...amb,...patch}).status,'invalid');
  }
  assert.equal(calc('amphotericin-b',{...amb,product:''}).status,'missing');
});
test('Liposomal low concentrations require confirmation and preserve final/additional volumes',()=>{
  for (const concentration of [0.2,0.5,'0,5']){
    assert.equal(calc('amphotericin-b',{...amb,concentration}).status,'missing');
  }
  assert.deepEqual(values(calc('amphotericin-b',{
    ...amb,concentration:'0,5',lowConcentrationConfirmed:'Đã xác nhận'
  })),[54,2,12,4,13.5,108,94.5,0.5,120,54]);
  assert.deepEqual(values(calc('amphotericin-b',{
    ...amb,age:1,concentration:0.2,lowConcentrationConfirmed:'Đã xác nhận'
  })).slice(5,8),[270,256.5,0.2]);
  assert.equal(calc('amphotericin-b',{...amb,concentration:0.75}).status,'error');
  assert.equal(calc('amphotericin-b',{...amb,concentration:1}).status,'ok');
  assert.equal(calc('amphotericin-b',{...amb,age:0.99}).status,'error');
});
test('Liposomal reference dose stays specific to the chosen indication',()=>{
  for (const [indication,dose,total] of [
    ['Nhiễm Aspergillus toàn thân',5,90],['Nhiễm Candida toàn thân',5,90],
    ['Nhiễm Cryptococcus toàn thân',5,90],
    ['Viêm màng não do Cryptococcus ở người nhiễm HIV',6,108]
  ]) {
    assert.equal(calc('amphotericin-b',{...amb,indication,dose:''}).status,'missing');
    assert.equal(calc('amphotericin-b',{...amb,indication,dose:3}).status,'error');
    const report=calc('amphotericin-b',{...amb,indication,dose});
    assert.equal(report.status,'ok');
    assert.equal(report.results[0].value,total);
    assert.equal(report.results[6].value,total/2-total/4);
  }
  assert.equal(calc('amphotericin-b',{...amb,dose:5}).status,'error');
});
test('Colistin advanced section keeps HSCC status and omits Sanford',()=>{
  const colistin=find('colistin');
  assert.match(colistin.advancedNote,/HSCC/);
  assert.doesNotMatch(colistin.advancedNote,/Sanford/i);
});
console.log('ANTIMICROBIAL TEST SUMMARY');
console.log('PASS:',pass);
console.log('FAIL:',fail);
process.exitCode=fail?1:0;
