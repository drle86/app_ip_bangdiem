// v0.8.13a - Blood gas interpretation
const BG_FIELDS=[
  {id:'sample',label:'Loại mẫu',unit:'',type:'select',options:['Động mạch','Tĩnh mạch','Mao mạch'].map(value=>({value,label:value}))},
  {id:'age',label:'Nhóm tuổi',unit:'',type:'select',options:['28 ngày đến dưới 18 tuổi','Sơ sinh dưới 28 ngày','Từ 18 tuổi'].map(value=>({value,label:value}))},
  {id:'ph',label:'pH',unit:'',min:6,max:8},
  {id:'pco2',label:'PCO₂',unit:'mmHg'},
  {id:'hco3',label:'Actual HCO₃ từ máy khí máu',unit:'mmol/L',optional:true},
  {id:'hco3Source',label:'Nguồn dùng để phân tích',unit:'',type:'select',optional:true,options:['Actual HCO₃','Total CO₂','Tính từ pH và PaCO₂','Chưa xác định'].map(value=>({value,label:value}))},
  {id:'totalCO2',label:'Total CO₂ hóa sinh',unit:'mmol/L',optional:true},
  {id:'course',label:'Diễn biến nếu đã xác định',unit:'',type:'select',optional:true,options:['Chưa xác định','Cấp','Mạn','Cấp trên nền mạn','Không rõ'].map(value=>({value,label:value}))},
  ...[
    ['na','Natri','mmol/L'],
    ['cl','Clo','mmol/L'],
    ['albumin','Albumin','g/L'],
    ['agRef','AG trung tâm tham chiếu labo','mmol/L'],
    ['agUpper','AG giới hạn trên labo','mmol/L'],
    ['pao2','PaO₂','mmHg'],
    ['fio2','FiO₂','%',{min:21,max:100}],
    ['spo2','SpO₂','%',{min:1,max:100}],
    ['paw','Áp lực đường thở trung bình','cmH₂O'],
    ['lactate','Lactate','mmol/L',{allowZero:true}],
    ['be','Base excess','mmol/L',{allowZero:true,allowNegative:true}],
    ['k','Kali','mmol/L']
  ].map(([id,label,unit,extra])=>({id,label,unit,optional:true,...extra})),
  {id:'agPair',label:'Na, Cl và bicarbonate/CO₂ cùng bộ xét nghiệm, tham chiếu phù hợp',unit:'',type:'select',optional:true,options:['Có','Không rõ'].map(value=>({value,label:value}))},
  {id:'baselineTrusted',label:'Mẫu nền ổn định, đáng tin cậy',unit:'',type:'select',optional:true,options:['Có','Không rõ'].map(value=>({value,label:value}))},
  {id:'basePh',label:'pH nền',unit:'',min:6,max:8,optional:true},
  {id:'basePco2',label:'PaCO₂ nền',unit:'mmHg',optional:true},
  {id:'baseHco3',label:'Actual HCO₃ nền',unit:'mmol/L',optional:true},
  {id:'imv',label:'Thở máy xâm nhập',unit:'',type:'select',optional:true,options:['Có','Không'].map(value=>({value,label:value}))}
];

const BG_GROUPS = [
  {title:'A. Kiềm toan chính',ids:['sample','age','ph','pco2','hco3','hco3Source','totalCO2','course']},
  {title:'B. Điện giải và AG',ids:['na','cl','k','albumin','agRef','agUpper','agPair']},
  {title:'C. Oxy hóa máu',ids:['pao2','fio2','spo2','paw','imv']},
  {title:'D. Thông số bổ sung',ids:['lactate','be']},
  {title:'E. Khí máu nền nếu có',ids:['baselineTrusted','basePh','basePco2','baseHco3']}
];
const BG_CONFIDENCE={ok:'Có dữ liệu',conditional:'Có điều kiện',missing:'Thiếu dữ liệu',warning:'Cần kiểm tra'};
const BG_NAMES = {MA:'Toan chuyển hóa', MK:'Kiềm chuyển hóa', RA:'Toan hô hấp', RK:'Kiềm hô hấp'};
const bgFmt = n => Number(n.toFixed(3)).toString();
const bgHH = (h, p) => 6.1 + Math.log10(h / (0.03 * p));

function bgBicarbonate(v) {
  const calculated = 0.03 * v.pco2 * 10 ** (v.ph - 6.1);
  const source = v.hco3Source ||
    (v.hco3 !== undefined ? 'Actual HCO₃' : v.totalCO2 !== undefined ? 'Total CO₂' : '');
  if (source === 'Tính từ pH và PaCO₂') {
    return {h:calculated, source, conditional:true, calculated, invalid:false};
  }
  const h = source === 'Total CO₂' ? v.totalCO2 : v.hco3;
  const discrepancy = h === undefined ? null : Math.abs(v.ph - bgHH(h,v.pco2));
  const invalid = source === 'Actual HCO₃' && discrepancy !== null && discrepancy > 0.05;
  return {h, source, calculated, discrepancy, invalid, conditional:source !== 'Actual HCO₃'};
}

function bgCompensation(mode,h,p) {
  if (mode === 'MA') return {actual:p,unit:'mmHg',formula:'Winter: 1,5 × HCO₃ + 8 ± 2',
    ranges:[['Winter',1.5*h+6,1.5*h+10]]};
  if (mode === 'MK') {
    const low=40+0.6*(h-24), high=40+0.75*(h-24);
    return {actual:p,unit:'mmHg',formula:'40 + (0,6–0,75) × (HCO₃ − 24); mốc định hướng 55 mmHg',
      ranges:low>55?[]:[['Kiềm chuyển hóa',low,Math.min(55,high)]]};
  }
  const d=Math.abs(p-40)/10;
  const ranges=mode==='RA'
    ?[['Cấp',24+d,24+2*d],['Mạn',24+3*d,24+4*d]]
    :[['Cấp',24-2*d,24-d],['Mạn',24-5*d,24-4*d]];
  return {actual:h,unit:'mmol/L', formula:mode==='RA'
    ?'HCO₃ tăng 1–2 (cấp) hoặc 3–4 (mạn) mmol/L mỗi 10 mmHg PaCO₂ tăng'
    :'HCO₃ giảm 1–2 (cấp) hoặc 4–5 (mạn) mmol/L mỗi 10 mmHg PaCO₂ giảm',
    ranges:ranges.filter(([,lo,hi])=>lo>0&&hi>=lo)};
}

function bgAcidBase(v, bicarbonate, add, conclusions) {
  const {h,source,calculated,discrepancy,invalid,conditional}=bicarbonate;
  const {ph,pco2:p}=v;
  const acid=ph<7.35,alk=ph>7.45;
  add('Tình trạng pH',acid?'Toan máu.':alk?'Kiềm máu.':'pH trong khoảng 7,35–7,45; không loại trừ rối loạn.','ok');
  const entered=[
    v.hco3!==undefined?'Actual HCO₃ nhập '+bgFmt(v.hco3)+' mmol/L':null,
    v.totalCO2!==undefined?'Total CO₂ hóa sinh nhập '+bgFmt(v.totalCO2)+' mmol/L':null
  ].filter(Boolean).join('; ');
  let note='pH nhập '+bgFmt(ph)+'; PaCO₂ '+bgFmt(p)+' mmHg; HCO₃ tính '+bgFmt(calculated)+' mmol/L.';
  if(entered)note+=' '+entered+'.';
  if(h!==undefined&&source==='Actual HCO₃'){
    note+=' pH tính từ Actual HCO₃: '+bgFmt(bgHH(h,p))+'; sai lệch '+bgFmt(discrepancy)+'.';
  }
  if (invalid) note+=' Actual HCO₃ không nhất quán. Giữ nguyên số đã nhập; chưa kết luận kiềm toan.';
  else if(source==='Total CO₂') note+=' Total CO₂ là phép đo độc lập. Kiểm tra thời điểm, loại mẫu và phương pháp; giả thuyết có điều kiện.';
  else if(source==='Chưa xác định') note+=' Chưa xác minh nguồn bicarbonate; giả thuyết có điều kiện.';
  else if(source==='Tính từ pH và PaCO₂') note+=' Giá trị suy từ hai thông số hiện tại, không phải phép đo độc lập.';
  add('Nguồn bicarbonate và tính nhất quán',note,invalid?'warning':h===undefined?'missing':conditional?'conditional':'ok',
    'Henderson–Hasselbalch: pH = 6,1 + log₁₀(HCO₃ ÷ (0,03 × PaCO₂)).');
  if(invalid||h===undefined) return;
  const modes=[];
  if(acid){
    if(h<24)modes.push('MA');
    if(p>40)modes.push('RA');
  }else if(alk){
    if(h>24)modes.push('MK');
    if(p<40)modes.push('RK');
  }else{
    if(h<22)modes.push('MA');
    if(h>26)modes.push('MK');
    if(p>45)modes.push('RA');
    if(p<35)modes.push('RK');
  }
  const confidence=conditional?'conditional':'ok';
  const matched=[];
  for(const mode of modes){
    const {actual,unit,ranges,formula}=bgCompensation(mode,h,p);
    const selected=(mode==='RA'||mode==='RK')&&['Cấp','Mạn'].includes(v.course)
      ?ranges.filter(r=>r[0]===v.course):ranges;
    if (!selected.length){
      add('Bù trừ – '+BG_NAMES[mode],'Ngoài phạm vi công thức; chưa xác định mức bù. Thực tế '+bgFmt(actual)+' '+unit+'.','conditional',formula);
      continue;
    }
    const fits=selected.filter(([,lo,hi])=>actual>=lo&&actual<=hi);
    if (fits.length) matched.push(mode);
    const below=selected.every(([,lo])=>actual<lo),above=selected.every(([, ,hi])=>actual>hi);
    const metabolic=mode==='MA'||mode==='MK';
    const lowName=metabolic?'kiềm hô hấp':'toan chuyển hóa';
    const highName=metabolic?'toan hô hấp':'kiềm chuyển hóa';
    let interpretation;
    if(fits.length)interpretation='Trong khoảng dự kiến: '+fits.map(r=>r[0]).join(', ')+'. Không loại trừ phối hợp.';
    else if(below||above)interpretation='Ngoài khoảng dự kiến; gợi ý kèm '+(below?lowName:highName)+'.';
    else interpretation='Không khớp các khoảng cấp/mạn; cần thêm diễn biến lâm sàng.';
    const expected=ranges.map(([label,lo,hi])=>label+': '+bgFmt(lo)+'–'+bgFmt(hi)+' '+unit).join('; ');
    const deltas=selected.map(([label,lo,hi])=>label+': '+bgFmt(actual<lo?actual-lo:actual>hi?actual-hi:0)+' '+unit).join('; ');
    add('Bù trừ – '+BG_NAMES[mode],expected+'; thực tế '+bgFmt(actual)+' '+unit+'. '+interpretation+
      ' Lệch khỏi biên gần nhất: '+deltas+'.',confidence,formula);
    if(modes.length===1)conclusions.push(conditional?'Giả thuyết có điều kiện: '+interpretation:interpretation);
  }
  let assessment;
  if(!modes.length)assessment='Chưa thấy kiểu rối loạn rõ; không loại trừ rối loạn kín đáo.';
  else if(!acid&&!alk){
    assessment=matched.length===1
      ?'pH trong khoảng tham chiếu. Giả thuyết phù hợp mức bù: '+BG_NAMES[matched[0]]+'.'
      :'pH trong khoảng tham chiếu; chưa xác định duy nhất rối loạn nguyên phát.';
  }else if(modes.length===2)assessment='Gợi ý phối hợp '+modes.map(x=>BG_NAMES[x].toLowerCase()).join(' và ')+'.';
  else assessment='Gợi ý '+BG_NAMES[modes[0]].toLowerCase()+'.';
  if(conditional)assessment='Giả thuyết có điều kiện. '+assessment;
  add('Rối loạn nguyên phát',assessment,confidence);
  conclusions.unshift(assessment);
  if(modes.some(x=>x==='RA'||x==='RK')||v.course==='Cấp trên nền mạn'||v.baselineTrusted){
    bgCourse(v,bicarbonate,add);
  }
}

function bgCourse(v,b,add) {
  let text=v.course&&v.course!=='Chưa xác định'&&v.course!=='Không rõ'
    ?'Diễn biến người dùng ghi nhận: '+v.course+'.'
    :'Diễn biến chưa xác định.';
  text+=' Không xác định cấp/mạn chỉ từ một mẫu.';
  const trusted=v.baselineTrusted==='Có'&&[v.basePh,v.basePco2,v.baseHco3].every(x=>x!==undefined)&&
    Math.abs(v.basePh-bgHH(v.baseHco3,v.basePco2))<=0.05;
  if(trusted&&b.source==='Actual HCO₃'&&!b.invalid&&b.h!==undefined){
    const dp=v.pco2-v.basePco2, dh=b.h-v.baseHco3;
    text+=' So với mẫu nền: ΔPaCO₂ '+bgFmt(dp)+' mmHg, ΔHCO₃ '+bgFmt(dh)+' mmol/L, ΔpH '+bgFmt(v.ph-v.basePh)+'.';
    if(dp!==0){
      const bounds=[dp/10,2*dp/10].sort((a,b)=>a-b);
      const expected=dh>=bounds[0]&&dh<=bounds[1];
      text+=' So tham khảo với đáp ứng hô hấp cấp từ nền ('+bounds.map(bgFmt).join(' đến ')+' mmol/L): '+
        (expected?'phù hợp về độ lớn':'ngoài khoảng tham khảo')+'.';
    }
  }else if(v.baselineTrusted||v.course==='Cấp trên nền mạn'){
    text+=' Chưa đủ mẫu nền tin cậy để đối chiếu.';
  }
  add('Diễn biến và khí máu nền',text+' Chưa đủ cơ sở tự xác nhận cấp trên nền mạn.','conditional');
}

function bgAnalyze(raw){
  const v=Object.create(null), issues=[];
  for(const f of BG_FIELDS){
    const limits=f.type==='select'?f:{
      max:1000000,
      ...(!f.allowZero&&!f.allowNegative?{min:0.001}:{}),
      ...f
    };
    const p=calcParse(raw?.[f.id],limits);
    if(p.status==='ok'&&typeof p.value==='number'&&Math.abs(p.value)>1000000){
      issues.push({status:'invalid',field:f.label,id:f.id});
      continue;
    }
    if(p.status==='missing'&&f.optional) continue;
    if(p.status!=='ok') { issues.push({status:p.status,field:f.label,id:f.id}); continue; }
    v[f.id]=p.value;
  }
  const steps=[],conclusions=[];
  const add=(title,text,confidence='ok',formula)=>steps.push({title,text,confidence,formula});
  const has=(...ids)=>ids.every(id=>v[id]!==undefined);
  const finish=(status,conclusion)=>({status,values:v,steps,conclusion,issues,field:issues[0]?.field});
  if(!has('sample','age')) return finish(issues[0]?.status||'missing','Thiếu thông tin để xác định phạm vi.');
  if(v.sample!=='Động mạch'||v.age!=='28 ngày đến dưới 18 tuổi'){
    add('1. Phạm vi','Chỉ hỗ trợ tự diễn giải khí máu động mạch ở trẻ ngoài giai đoạn sơ sinh đến dưới 18 tuổi.');
    return finish('unsupported','Ngoài phạm vi thuật toán; cần đánh giá theo loại mẫu và tuổi.');
  }
  const acidInputs = has('ph','pco2') && !issues.some(x=>x.id==='hco3Source');
  const bicarbonate = acidInputs ? bgBicarbonate(v) : {h:undefined,invalid:false};
  if (acidInputs) bgAcidBase(v,bicarbonate,add,conclusions);
  else add('Kiềm toan','Thiếu bộ dữ liệu pH, PaCO₂ và nguồn bicarbonate hợp lệ.','missing');
  if (bicarbonate.invalid) conclusions.unshift('Dữ liệu kiềm toan không nhất quán. Các phần độc lập vẫn được kiểm tra.');
  if (bicarbonate.h===undefined && !issues.some(x=>['ph','pco2','hco3','totalCO2','hco3Source'].includes(x.id))) {
    issues.push({status:'missing',field:'Bicarbonate theo nguồn đã chọn',id:'hco3'});
  }
  if (issues.length) add('Giới hạn dữ liệu',issues.map(x=>(x.status==='missing'?'Thiếu: ':'Không hợp lệ: ')+x.field).join('; ')+'.','warning');
  const agReferenceInvalid = bgAnionGap(v,bicarbonate,add,conclusions);
  bgOxygenation(v,add,conclusions);
  bgSupplementary(v,add);
  const status=issues[0]?.status || (bicarbonate.invalid||agReferenceInvalid?'inconsistent':'ok');
  return finish(status,conclusions.join(' '));
}

function bgAnionGap(v,bicarbonate,add,conclusions) {
  const has=(...ids)=>ids.every(id=>v[id]!==undefined);
  const fmt=bgFmt;
  const chemistry = v.totalCO2 !== undefined;
  const h = chemistry ? v.totalCO2 : v.hco3;
  const agReferenceInvalid = has('agRef','agUpper') && v.agRef>v.agUpper;
  if (agReferenceInvalid) add('Tham chiếu AG','AG trung tâm tham chiếu lớn hơn giới hạn trên; kiểm tra lại dữ liệu.','warning');
  // Bước 5 và 6. Anion gap và Delta ratio
  if(has('na','cl')&&h!==undefined){
    const ag=v.na-v.cl-h;
    const corrected=has('albumin')
      ?ag+2.5*(4-v.albumin/10):null;
    add('5. Anion gap',
      `AG không kali ${fmt(ag)} mmol/L. `+
      (corrected===null
        ?'Thiếu albumin, chưa hiệu chỉnh.'
        :`AG hiệu chỉnh ${fmt(corrected)} mmol/L.`) +
      (chemistry?' Dùng Total CO₂ hóa sinh.':' Dùng Actual HCO₃ nhập.') +
      ' Cần mẫu cùng thời điểm và tham chiếu phù hợp.', v.agPair==='Có'&&(chemistry||!bicarbonate.invalid)?'ok':'conditional');
    if (!chemistry && (bicarbonate.invalid || v.hco3Source==='Chưa xác định')) {
      add('6. Delta ratio','Chưa phân loại: Actual HCO₃ không nhất quán hoặc chưa xác minh nguồn.','conditional');
    } else if(!agReferenceInvalid && has('agUpper')){
      const above=(corrected??ag)>v.agUpper;
      if(above){
        conclusions.push(corrected===null
          ?'AG chưa hiệu chỉnh cao hơn giới hạn labo.'
          :'AG hiệu chỉnh cao hơn giới hạn labo.');
        if(h<24){
          conclusions.push((v.agPair==='Có'?'Gợi ý':'Nếu các mẫu tương ứng, gợi ý')+' thành phần toan chuyển hóa tăng AG; cần đối chiếu xét nghiệm và lâm sàng.');
        }
      }else{
        add('5. Đối chiếu AG','Không vượt giới hạn trên đã nhập; không loại trừ toan chuyển hóa.');
      }
      if(corrected!==null&&above&&has('agRef')&&h<24&&corrected>v.agRef&&(chemistry||(!bicarbonate.invalid&&bicarbonate.source==='Actual HCO₃'))){
        const ratio=(corrected-v.agRef)/(24-h);
        const hint=ratio<1
          ?'Gợi ý thêm thành phần toan chuyển hóa AG không tăng.'
          :ratio>2
            ?'Gợi ý thêm kiềm chuyển hóa hoặc HCO₃ nền cao.'
            :'Không gợi rõ thành phần chuyển hóa bổ sung.';
        const paired=v.agPair==='Có';
        add('6. Delta ratio','Delta ratio '+fmt(ratio)+'. '+(paired?hint:'Chưa phân loại: cần xác minh bộ xét nghiệm và tham chiếu.')+' Chỉ có giá trị hỗ trợ.',paired?'ok':'conditional');
      }else{
        add('6. Delta ratio','Chưa đủ điều kiện tính: cần AG hiệu chỉnh tăng, AG trung tâm tham chiếu và HCO₃ < 24.');
      }
    }else if(!agReferenceInvalid){
      add('5. Đối chiếu AG','Thiếu giới hạn trên của labo; chưa phân loại AG tăng.');
      add('6. Delta ratio','Chưa đủ dữ liệu tham chiếu.');
    }
  }else{
    add('5. Anion gap','Thiếu Na, Cl hoặc giá trị bicarbonate phù hợp.','missing');
    add('6. Delta ratio','Chưa đủ dữ liệu.','missing');
  }
  return agReferenceInvalid;
}

function bgOxygenation(v,add,conclusions) {
  const has=(...ids)=>ids.every(id=>v[id]!==undefined);
  const fmt=bgFmt;
  // Bước 7. Đánh giá oxy hóa
  const oxygen=[];
  if(has('pao2','fio2')){
    oxygen.push('P/F '+fmt(v.pao2*100/v.fio2)+' mmHg');
  }
  if(has('spo2','fio2')&&v.spo2>=88&&v.spo2<=97){
    oxygen.push('S/F '+fmt(v.spo2*100/v.fio2));
  }
  if(v.imv==='Có'&&has('fio2','paw')){
    if(has('pao2')){
      oxygen.push('OI '+fmt(v.fio2*v.paw/v.pao2));
    }
    if(has('spo2')&&v.spo2>=88&&v.spo2<=97){
      oxygen.push('OSI '+fmt(v.fio2*v.paw/v.spo2));
    }
  }
  add('7. Oxy hóa',oxygen.length
    ?oxygen.join('; ')+'. Không tự phân độ PARDS.'
    :'Chưa đủ dữ liệu hoặc ngoài phạm vi tính chỉ số.',oxygen.length?'ok':'missing',
    'P/F = PaO₂ ÷ FiO₂; S/F = SpO₂ ÷ FiO₂ (FiO₂ dạng phân số). OI = FiO₂ (%) × áp lực đường thở trung bình ÷ PaO₂; OSI thay PaO₂ bằng SpO₂ (%). S/F và OSI trong phạm vi SpO₂ 88–97%; OI và OSI chỉ khi thở máy xâm nhập.');
  conclusions.push(oxygen.length
    ?'Chỉ số oxy hóa: '+oxygen.join('; ')+'.'
    :'Chưa đủ dữ liệu đánh giá oxy hóa bằng các chỉ số.');
}

function bgSupplementary(v,add) {
  const has=id=>v[id]!==undefined;
  const fmt=bgFmt;
  // Bước 8. Thông số bổ sung
  const extra=[
    ['lactate','Lactate'],['be','BE'],['k','Kali'],['na','Natri'],['cl','Clo']
  ].filter(([id])=>has(id)).map(([id,label])=>
    `${label}: ${fmt(v[id])} mmol/L`
  );
  add('8. Thông số bổ sung',extra.length
    ?extra.join('; ')+'. Đối chiếu tham chiếu theo tuổi và labo.'
    :'Chưa nhập lactate, BE hoặc điện giải.',extra.length?'conditional':'missing');
}

function bgReportText(report){
  const inputs=BG_FIELDS
    .filter(f=>report.values[f.id]!==undefined)
    .map(f=>`${f.label}: ${report.values[f.id]} ${f.unit}`.trim());
  return [
    ...inputs,'',
    ...report.steps.map(s=>[s.title+' · '+BG_CONFIDENCE[s.confidence],s.text,s.formula].filter(Boolean).join('\n')),
    '9. Kết luận tổng hợp',
    report.conclusion,
    'Chưa kiểm định lâm sàng; không thay thế đánh giá lâm sàng.'
  ].join('\n');
}
