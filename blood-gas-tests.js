
// v0.8.11j - Blood gas tests
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const ctx=vm.createContext({});
for(const f of ['calculation-engine.js','blood-gas-engine.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
}
const analyze=vm.runInContext('bgAnalyze',ctx);
const reportText=vm.runInContext('bgReportText',ctx);
const base={
  sample:'Động mạch',
  age:'28 ngày đến dưới 18 tuổi'
};
const ph=(h,p)=>6.1+Math.log10(h/(0.03*p));
const input=(hco3,pco2,extra={})=>({
  ...base,hco3,pco2,ph:ph(hco3,pco2),...extra
});
let pass=0,fail=0;
function test(name,fn){
  try{
    fn();
    pass++;
    console.log('PASS:',name);
  }catch(e){
    fail++;
    console.error('FAIL:',name,e.message);
  }
}
function ok(h,p,extra={}){
  const r=analyze(input(h,p,extra));
  assert.equal(r.status,'ok');
  return r;
}
function match(h,p,extra,pattern){
  assert.match(reportText(ok(h,p,extra)),pattern);
}
// Toan kiềm và bù trừ
test('Normal example',()=>match(
  24,40,{},/Chưa thấy kiểu rối loạn rõ/
));
test('Metabolic acidosis Winter',()=>match(
  12,26,{},/Trong khoảng dự kiến: Winter/
));
test('Metabolic acidosis respiratory acidosis',()=>match(
  12,40,{},/gợi ý kèm toan hô hấp/
));
test('Metabolic acidosis respiratory alkalosis',()=>match(
  12,20,{},/gợi ý kèm kiềm hô hấp/
));
test('Same direction mixed acidosis',()=>match(
  12,60,{},/Gợi ý phối hợp toan chuyển hóa và toan hô hấp/
));
test('Same direction mixed alkalosis',()=>match(
  30,30,{},/Gợi ý phối hợp kiềm chuyển hóa và kiềm hô hấp/
));
test('Metabolic alkalosis',()=>match(
  36,48,{},/Trong khoảng dự kiến: Kiềm chuyển hóa/
));
test('Metabolic alkalosis with PaCO2 below the expected interval',()=>match(
  36,42,{ph:7.5},/gợi ý kèm kiềm hô hấp/
));
test('Metabolic alkalosis with PaCO2 above the expected interval',()=>match(
  36,52,{ph:7.5},/gợi ý kèm toan hô hấp/
));
test('Acute respiratory acidosis',()=>match(
  27,60,{course:'Cấp'},/Trong khoảng dự kiến: Cấp/
));
test('Chronic respiratory acidosis',()=>match(
  32,60,{course:'Mạn'},/Trong khoảng dự kiến: Mạn/
));
test('Acute respiratory alkalosis',()=>match(
  21,20,{course:'Cấp'},/Trong khoảng dự kiến: Cấp/
));
test('Chronic respiratory alkalosis range',()=>match(
  15,20,{course:'Mạn'},/Mạn: 14–16/
));
test('Unknown course',()=>match(
  27,60,{},/Cấp: 26–28 mmol\/L; Mạn: 30–32/
));
test('Normal pH with abnormal values',()=>match(
  15,25,{},/chưa xác định duy nhất rối loạn nguyên phát/
));
// Anion gap
test('AG and corrected AG',()=>match(
  12,26,{na:140,cl:104,albumin:30},/AG hiệu chỉnh 26.5/
));
test('Delta ratio',()=>match(
  12,26,{
    na:140,cl:104,albumin:30,agRef:12,agUpper:12
  },/Delta ratio 1.208/
));
test('Albumin absent',()=>match(
  12,26,{na:140,cl:104},/Thiếu albumin/
));
test('AG lab reference absent',()=>match(
  12,26,{na:140,cl:104,albumin:30},/chưa phân loại AG tăng/
));
test('AG reference order invalid',()=>assert.equal(
  analyze(input(12,26,{
    na:140,cl:104,agRef:15,agUpper:12
  })).status,'inconsistent'
));
// Oxy hóa
test('Oxygenation',()=>match(
  24,40,{
    pao2:80,fio2:50,spo2:95,paw:10,imv:'Có'
  },/P\/F 160 mmHg; S\/F 190; OI 6.25; OSI 5.263/
));
test('OI only with invasive ventilation',()=>assert.doesNotMatch(
  reportText(ok(24,40,{pao2:80,fio2:50,paw:10})),/\bOI\s+\d/
));
test('High SpO2 not used for S/F',()=>assert.doesNotMatch(
  reportText(ok(24,40,{fio2:50,spo2:100})),/S\/F \d/
));
// Giới hạn và an toàn
test('Venous sample not interpreted',()=>assert.equal(
  analyze(input(24,40,{sample:'Tĩnh mạch'})).status,'unsupported'
));
test('Capillary sample not interpreted',()=>assert.equal(
  analyze(input(24,40,{sample:'Mao mạch'})).status,'unsupported'
));
test('Neonate not interpreted',()=>assert.equal(
  analyze(input(24,40,{age:'Sơ sinh dưới 28 ngày'})).status,'unsupported'
));
test('Entered bicarbonate drives analysis even when inputs differ from Henderson–Hasselbalch',()=>{
  const result=ok(12,26,{ph:7.18});
  assert.match(reportText(result),/Trong khoảng dự kiến: Winter/);
  assert.match(reportText(result),/HCO₃ nhập 12 mmol\/L/);
  assert.doesNotMatch(reportText(result),/HCO₃ tính|pH tính|Henderson|không nhất quán/);
});
test('Missing required field',()=>assert.equal(
  analyze({...base,ph:7.4,pco2:40}).status,'missing'
));
test('Optional fields blank',()=>assert.equal(
  ok(24,40,{na:'',albumin:'',course:''}).status,'ok'
));
test('Invalid FiO2',()=>assert.equal(
  analyze(input(24,40,{fio2:0.5})).status,'invalid'
));
test('Negative base excess',()=>match(
  12,26,{be:-10,lactate:0},/Lactate: 0 mmol\/L; BE: -10 mmol\/L/
));
test('Zero denominator rejected',()=>assert.equal(
  analyze(input(24,40,{pco2:0})).status,'invalid'
));
test('Unrecognized option',()=>assert.equal(
  analyze(input(24,40,{sample:'Unknown'})).status,'invalid'
));
test('Compensation compares unrounded boundaries and reports the difference',()=>{
  const at=reportText(ok(12,28,{}));
  assert.match(at,/Trong khoảng dự kiến: Winter/);
  const outside=reportText(ok(12,28.0001,{}));
  assert.match(outside,/Ngoài khoảng dự kiến; gợi ý kèm toan hô hấp/);
  assert.match(outside,/Lệch khỏi biên gần nhất/);
});
test('Metabolic alkalosis does not invert a range above the orienting 55 mmHg mark',()=>{
  const result=ok(55,55,{});
  const section=result.steps.find(s=>s.title==='Bù trừ – Kiềm chuyển hóa');
  assert.match(section.text,/Ngoài phạm vi công thức/);
  assert.doesNotMatch(section.text,/58.6–55/);
});
test('Normal pH can support a single compensation hypothesis',()=>{
  const result=ok(30,55,{});
  assert.match(reportText(result),/Giả thuyết phù hợp mức bù: Toan hô hấp/);
});
test('Intermediate respiratory compensation cannot confirm acute-on-chronic',()=>{
  const result=ok(29,60,{course:'Cấp trên nền mạn'});
  assert.match(reportText(result),/Không khớp các khoảng cấp\/mạn/);
  assert.match(reportText(result),/Chưa đủ mẫu nền tin cậy/);
  assert.match(reportText(result),/Chưa đủ cơ sở tự xác nhận cấp trên nền mạn/);
});
test('Trusted entered baseline produces a conditional numerical comparison',()=>{
  const result=ok(32,65,{course:'Cấp trên nền mạn',baselineTrusted:'Có',basePh:7.6,basePco2:55,baseHco3:30});
  const section=result.steps.find(s=>s.title.startsWith('Diễn biến'));
  assert.equal(section.confidence,'conditional');
  assert.match(section.text,/ΔPaCO₂ 10 mmHg, ΔHCO₃ 2 mmol\/L/);
});
test('Entered HCO3 guides compensation while total CO2 still guides AG',()=>{
  const r=ok(12,26,{ph:7.18,na:140,cl:104,totalCO2:14,albumin:30,pao2:80,fio2:50});
  assert.equal(r.values.hco3,12);
  assert.match(reportText(r),/Trong khoảng dự kiến: Winter/);
  assert.match(reportText(r),/AG không kali 22 mmol\/L/);
  assert.match(reportText(r),/P\/F 160 mmHg/);
});
test('Total CO2 never replaces missing HCO3 in acid-base analysis',()=>{
  const r=analyze({...base,ph:7.3,pco2:26,totalCO2:14,na:140,cl:104});
  assert.equal(r.status,'missing');
  assert.match(reportText(r),/AG không kali 22 mmol\/L/);
  assert.doesNotMatch(reportText(r),/Rối loạn nguyên phát|Winter/);
});
test('Unknown HCO3 provenance keeps the interpretation conditional',()=>{
  const result=ok(24,40,{hco3Source:'Chưa xác định'});
  assert.match(reportText(result),/Chưa xác minh nguồn bicarbonate/);
  assert.equal(result.steps.find(s=>s.title==='Nguồn bicarbonate').confidence,'conditional');
});
test('Unverified Delta ratio stays provisional; invalid AG reference preserves oxygenation',()=>{
  const values={na:140,cl:104,albumin:30,agRef:12,agUpper:12};
  assert.match(reportText(ok(12,26,values)),/Chưa phân loại: cần xác minh bộ xét nghiệm/);
  assert.match(reportText(ok(12,26,{...values,agPair:'Có'})),/Không gợi rõ thành phần chuyển hóa bổ sung/);
  const invalid=analyze(input(12,26,{...values,agRef:15,pao2:80,fio2:50}));
  assert.equal(invalid.status,'inconsistent');
  assert.match(reportText(invalid),/P\/F 160 mmHg/);
});
test('Delta guard excludes normal or increased bicarbonate despite increased AG',()=>{
  assert.doesNotMatch(reportText(ok(24,40,{na:150,cl:102,albumin:40,agRef:10,agUpper:12,agPair:'Có'})),/Delta ratio \d/);
});
test('Missing or invalid primary input does not suppress independent measurements',()=>{
  const r=analyze({...base,ph:'',pco2:40,fio2:50,pao2:80,be:'−5,5'});
  assert.equal(r.status,'missing');
  assert.match(reportText(r),/P\/F 160 mmHg/);
  assert.match(reportText(r),/BE: -5.5 mmol\/L/);
});
// TỔNG KẾT
console.log('BLOOD GAS TEST SUMMARY\nPASS:',pass,'\nFAIL:',fail);
process.exitCode=fail?1:0;
