// Công cụ thử nghiệm v1.0.1. Trích số liệu theo nguồn, không chọn liều thay bác sĩ.
const antimicrobialSources = {
  tb:{text:'Bộ Y tế, 162/QĐ-BYT (2024), mục 2.1.2 và Phụ lục 6, Bảng 1 và các bảng FDC, trang in 179–182.',
    url:'https://static.luatvietnam.vn/uploaded/VIETLAWFILE/2024/1/162_QD_BYT_240124101457.pdf'},
  col:{text:'Dược thư Quốc gia Việt Nam 2022, chuyên luận Colistin, mục 10.2.1–10.2.2 trên bản tra cứu.',
    url:'https://trungtamthuoc.com/hoat-chat/colistin'},
  consensus:{text:'Tsuji và cộng sự (2019), quy ước CBA/CMS.',
    url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7437259/'},
  fungal:{text:'Bộ Y tế, 3429/QĐ-BYT (2021), mục 3.2.1 và Phụ lục 1–3.',
    url:'https://luatvietnam.vn/y-te/quyet-dinh-3429-qd-byt-bo-y-te-205399-d1.html'},
  amphotericinFormulary:{text:'Dược thư Quốc gia Việt Nam 2022, Amphotericin B, mục 10.2 và 10.3 (bản tra cứu trực tuyến).',
    url:'https://trungtamthuoc.com/hoat-chat/amphotericin-b'},
  amphotericinRch:{text:'RCH Paediatric Injectable Guidelines, Amphotericin B, Liposomal: Presentation and preparation; IV administration.',
    url:'https://pig.rch.org.au/pages/amphotericin-b-liposomal'},
  liposomal:{text:'Nhãn Hoa Kỳ của AmBisome liposomal 50 mg, Pediatric Use và Dosage and Administration.',
    url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f7be6506-4d20-401e-a0ff-02ad7c33158a'}
};

const liposomalReferenceDoses = new Map([
  ['Điều trị kinh nghiệm sốt giảm bạch cầu trung tính',3],
  ['Nhiễm Aspergillus toàn thân',5],
  ['Nhiễm Candida toàn thân',5],
  ['Nhiễm Cryptococcus toàn thân',5],
  ['Viêm màng não do Cryptococcus ở người nhiễm HIV',6]
]);

const pediatricTbTargets={H:[10,7,15,300],R:[15,10,20],Z:[35,30,40],E:[20,15,25]};

function colistinUnitReference(miu) {
  return {iu:miu*1e6,cba:miu*33,cms:miu*80};
}

function antimicrobialTools() {
  const quality={development:'implemented',evidence:'preliminary',software:'partial',clinical:'unvalidated'};
  const age=calcField('age','Tuổi','tháng',{allowZero:true});
  const weight=calcField('weight','Cân nặng','kg');
  const confirmed=(id,label)=>calcChoice(id,label,['Đã xác nhận']);
  const result=calcOutput;
  const tbName=(phase,med)=>phase+' · '+med;
  const a2aApproval='A2a 2HRZE/2RH đã được chủ dự án duyệt sau khi tham vấn chuyên gia lao.';
  const a2aCheck=(id,label)=>({...confirmed(id,label),when:v=>v.regimen==='A2a'});
  return [
    {
      id:'tb-pediatric',title:'Liều thuốc lao nhạy cảm ở trẻ em',
      subtitle:'Đối chiếu phác đồ đã chọn và bảng FDC',keywords:'isoniazid rifampicin ethambutol pyrazinamid',
      medication:true,quality,references:[antimicrobialSources.tb,
        {text:'Bộ Y tế, 3176/QĐ-BYT (2024), Bảng 15, mã phác đồ A2a.',
          url:'https://trungtamytelagi.vn/Download.aspx?File=%2FUploads%2Ffiles%2FQuyetDinh%2F3176+Q%C4%90_BYT.pdf#page=100'},
        {text:'WHO, hướng dẫn phác đồ bốn tháng cho lao nhạy cảm không nặng.',
          url:'https://tbksp.who.int/en/node/3022'},
        {text:'ATS/CDC/ERS/IDSA (2025), câu hỏi PICO 2.',
          url:'https://doi.org/10.1164/RCCM.202410-2096ST'}],
      note:'Bản thử nghiệm, chưa hoàn tất thẩm định toàn phiên bản. '+a2aApproval+' Phạm vi 3 tháng đến dưới 16 tuổi. Chỉ tính sau khi đã xác nhận lao nhạy cảm và phác đồ. A2a cần xác nhận đủ ba tiêu chí mục 2.1.2 QĐ 162: tổn thương X-quang nhẹ theo danh mục, Xpert MTB/RIF hoặc Ultra âm tính, vết, rất thấp hoặc thấp, hoặc AFB âm tính, và triệu chứng nhẹ không cần nội trú. Loại trừ dấu hiệu nguy hiểm, khó thở liên tục, khò khè hoặc thở rít, suy dinh dưỡng nặng, suy hô hấp, nhiễm trùng nặng và dấu hiệu lao ngoài phổi theo mục này. Lao màng não, B2a, lao kháng thuốc và các trường hợp cá thể hóa chưa có kết quả tự động.',
      formula:'Liều thực tế = hàm lượng × số viên trong bảng. Liều/kg = liều thực tế ÷ cân nặng.',
      fields:[age,weight,
        calcChoice('form','Thể lâm sàng',['Lao phổi','Lao ngoài phổi phù hợp A2','Lao xương khớp','Lao hệ thần kinh trung ương','Thể không nặng đang xem xét A2a','Khác hoặc nghi kháng thuốc']),
        calcChoice('regimen','Phác đồ do bác sĩ xác định',['A2','A2a','B2','B2a']),
        calcChoice('method','Cách trình bày',['FDC theo bảng','Liều tham chiếu từng hoạt chất']),
        confirmed('susceptible','Đã đánh giá lao nhạy cảm và điều kiện phác đồ'),
        a2aCheck('a2aImaging','A2a: X-quang nhẹ đúng tiêu chí của QĐ 162'),
        a2aCheck('a2aMicrobiology','A2a: Đạt tiêu chí Xpert/Ultra hoặc AFB'),
        a2aCheck('a2aClinical','A2a: Triệu chứng nhẹ và đã rà đủ tiêu chuẩn loại trừ')],
      calculate(v){
        const a2=v.regimen==='A2'&&['Lao phổi','Lao ngoài phổi phù hợp A2'].includes(v.form);
        const a2a=v.regimen==='A2a'&&v.form==='Thể không nặng đang xem xét A2a';
        const b2=v.regimen==='B2'&&v.form==='Lao xương khớp';
        const pediatricForm=v.weight<25;
        if ((!a2&&!a2a&&!b2)||v.age<3||v.age>=192||v.weight<4||v.weight>=65||(!pediatricForm&&v.method!=='FDC theo bảng')) {
          throw Error('Ngoài phạm vi đã xác minh của công cụ.');
        }
        const tablets=pediatricForm ? [8,12,16,25].findIndex(limit=>v.weight<limit)+1 :
          v.weight<30 ? 2 : v.weight<35 ? 3 : 4;
        const strengths=pediatricForm ? {H:50,R:75,Z:150,E:100} : {H:75,R:150,Z:400,E:275};
        const out=[];
        for(const [phase,meds] of [['Tấn công',['H','R','Z','E']],['Duy trì',['H','R']]]){
          if(v.method==='FDC theo bảng'){
            const product=phase==='Tấn công'
              ? (pediatricForm?'RHZ 75/50/150 và E 100 (mỗi loại)':'HRZE 75/150/400/275')
              : (pediatricForm?'RH 75/50':'HR 75/150');
            out.push(result(phase+' · '+product,tablets,'viên/ngày'));
          }
          for(const med of meds){
            const [target,,,max]=pediatricTbTargets[med];
            const mg=v.method==='FDC theo bảng'?strengths[med]*tablets:Math.min(target*v.weight,max??Infinity);
            out.push(result(tbName(phase,med),mg,'mg/ngày'),result(tbName(phase,med)+' theo cân nặng',mg/v.weight,'mg/kg/ngày'));
          }
        }
        return out;
      },
      explain(v,rows){
        const months=v.regimen==='B2'?10:v.regimen==='A2a'?2:4;
        return {steps:['Tấn công 2 tháng; duy trì '+months+' tháng; tổng '+(months+2)+' tháng. Dùng hàng ngày.',
          ...(v.regimen==='A2a'?[a2aApproval+' Tấn công: H, R, Z, E. Duy trì: R, H.']:[]),
          v.weight<25 ? 'Bảng FDC trẻ em: 4–<8, 8–<12, 12–<16, 16–<25 kg.'
            : 'Bảng 6 FDC cho trẻ em/vị thành niên từ 25 kg. Bậc 25–<30 kg dựa trên ý kiến bác sĩ lâm sàng.',
          'Không làm tròn hoặc bẻ viên ngoài bảng.',
          ...Object.entries(pediatricTbTargets).map(([name,[target,min,max,cap]])=>name+': mục tiêu '+target+
            ', khoảng '+min+'–'+max+' mg/kg/ngày'+(cap?' · tối đa '+cap+' mg/ngày trong bảng liều chung':'')+'.')],
          limits:v.weight>=25 ? undefined : rows.filter(row=>{
            if(row.unit!=='mg/kg/ngày')return false;
            const key=row.label.split(' · ')[1][0];
            const [,min,max]=pediatricTbTargets[key];
            return row.value<min||row.value>max;
          }).map(row=>'Ngoài khoảng mg/kg tham chiếu: '+row.label+'. Kiểm tra lại loại viên, cân nặng và bảng nguồn.')};
      }
    },
    {
      id:'colistin',title:'Colistin (colistimethate sodium)',
      subtitle:'Truyền tĩnh mạch hoặc khí dung',keywords:'cms cba miu iu colistimethate',
      medication:true,quality,references:[antimicrobialSources.col,antimicrobialSources.consensus],
      note:'Cảnh báo độc tính thận và thần kinh. Xác minh chế phẩm CMS, chức năng thận và chỉ định trước khi dùng. IV chỉ tính đến 40 kg và khi chức năng thận bình thường, ổn định. Khí dung chỉ hỗ trợ trên 2 tuổi. Trẻ từ 2 tuổi trở xuống nằm ngoài phạm vi của công cụ. Khí dung có nguy cơ ho, co thắt phế quản. Dung môi và phương pháp phụ thuộc nhãn chế phẩm.',
      scopeError(raw){
        const parsed=calcParse(raw.age,age);
        if(raw.route==='Khí dung'&&parsed.status==='ok'&&parsed.value<=24) {
          return 'Ngoài phạm vi hỗ trợ: công cụ khí dung chỉ tính cho trẻ trên 2 tuổi.';
        }
      },
      advancedNote:'HSCC, Cockcroft–Gault và lọc máu: chưa kích hoạt.',
      formula:'IV: kg × IU/kg/ngày ÷ 3. Khí dung: MIU/lần × số lần/ngày.',
      fields:[{...calcChoice('route','Đường dùng',['Tĩnh mạch','Khí dung']),clears:['ivDose','nebDose','frequency','renal']},age,
        {...weight,when:v=>v.route==='Tĩnh mạch'},
        {...confirmed('renal','Đã xác nhận chức năng thận bình thường và ổn định'),when:v=>v.route==='Tĩnh mạch'},
        calcField('ivDose','Mức liều bác sĩ đã chọn','IU/kg/ngày',{min:75000,max:150000,when:v=>v.route==='Tĩnh mạch'}),
        calcField('nebDose','Liều bác sĩ đã chọn','MIU/lần',{when:v=>v.route==='Khí dung'}),
        calcField('frequency','Số lần khí dung','lần/ngày',{min:2,max:3,integer:true,when:v=>v.route==='Khí dung'})],
      calculate(v){
        if(v.age>=216)throw Error('Ngoài phạm vi nhi khoa.');
        if(v.route==='Tĩnh mạch'){
          if(v.weight>40||v.age<1)throw Error('Chưa hỗ trợ phạm vi này.');
          const day=v.ivDose*v.weight;
          return [result('Mỗi lần',day/3,'IU/lần'),result('Mỗi lần',day/3e6,'MIU/lần'),
            result('Trong 24 giờ',day/1e6,'MIU/ngày'),result('Khoảng cách',8,'giờ')];
        }
        if(v.age<=24)throw Error('Ngoài phạm vi hỗ trợ khí dung.');
        const cap=6;
        const day=v.nebDose*v.frequency;
        if(v.nebDose<1||v.nebDose>2||day>cap) {
          throw Error('Ngoài khoảng của nguồn.');
        }
        return [result('Mỗi lần',v.nebDose,'MIU/lần'),result('Trong 24 giờ',day,'MIU/ngày'),result('Tối đa theo nguồn',cap,'MIU/ngày')];
      },
      explain(v){
        const reference=colistinUnitReference(1);
        return {steps:[v.route==='Tĩnh mạch'
          ?'Khoảng theo cân nặng: '+(75000*v.weight)+'–'+(150000*v.weight)+' IU/ngày; chia 3 lần.'
          :'Trên 2 tuổi: 1–2 MIU/lần, 2–3 lần/ngày; tối đa 6 MIU/ngày.',
          'Quy đổi tham chiếu: 1 MIU = '+reference.iu+' IU ≈ '+reference.cba+
          ' mg CBA ≈ '+reference.cms+' mg khối lượng CMS. Kiểm tra nhãn, không kê đơn theo mg CMS.']};
      }
    },
    {
      id:'amphotericin-b',title:'Amphotericin B · tính pha truyền',
      subtitle:'Đối chiếu riêng từng dạng bào chế',keywords:'liposomal ablc deoxycholate lipid',
      medication:true,quality,references:[antimicrobialSources.amphotericinFormulary,antimicrobialSources.fungal,
        antimicrobialSources.liposomal,antimicrobialSources.amphotericinRch],
      note:'Chỉ tính cho AmBisome 50 mg hoặc chế phẩm đã xác minh hướng dẫn tương ứng. Bác sĩ xác nhận chỉ định, giai đoạn điều trị và liều. Không dùng NaCl 0,9% để hoàn nguyên hoặc pha loãng. Kiểm tra phản ứng truyền, chức năng thận, kali và magie.',
      formula:'mg = kg × mg/kg; mL cần rút = mg ÷ nồng độ hoàn nguyên; mL cuối = mg ÷ nồng độ đích; glucose 5% thêm = mL cuối − mL cần rút; mL/giờ = mL cuối ÷ giờ.',
      fields:[age,weight,calcChoice('form','Dạng bào chế',['Liposomal','ABLC','Deoxycholate']),
        {...calcChoice('indication','Chỉ định đã xác nhận',[...liposomalReferenceDoses.keys()]),clears:['dose']},
        confirmed('product','Nhãn phù hợp đúng chế phẩm được dẫn'),calcField('vial','Hàm lượng lọ','mg',{min:50,max:50}),
        calcField('dose','Liều bác sĩ đã chọn','mg/kg/ngày',{min:3,max:6,
          displayUnit:v=>liposomalReferenceDoses.has(v.indication)?'Dược thư: '+liposomalReferenceDoses.get(v.indication)+' mg/kg/ngày':''}),
        calcField('concentration','Nồng độ cuối','mg/mL',{min:0.2,max:2}),
        {...confirmed('lowConcentrationConfirmed','Đã xác nhận nồng độ thấp phù hợp cho trẻ nhỏ theo nhãn'),
          when:v=>{
            const {value}=calcParse(v.concentration,{});
            return value>=0.2&&value<=0.5;
          }},
        calcField('minutes','Thời gian truyền theo nhãn','phút',{min:120,max:120})],
      calculate(v){
        if(v.form!=='Liposomal'||v.age<1||v.age>=204)throw Error('Chưa xác minh dạng hoặc tuổi.');
        if(v.dose!==liposomalReferenceDoses.get(v.indication))throw Error('Liều không khớp tham chiếu theo chỉ định đã chọn.');
        if(v.concentration>0.5&&v.concentration<1)throw Error('Nồng độ nằm ngoài hai khoảng được hỗ trợ.');
        const mg=v.weight*v.dose, vials=Math.ceil(mg/v.vial), volume=mg/v.concentration;
        const drawn=mg/4;
        return [result('Liều',mg,'mg'),result('Số lọ cần chuẩn bị',vials,'lọ'),
          result('Nước cất pha tiêm mỗi lọ',12,'mL/lọ'),result('Nồng độ hoàn nguyên',4,'mg/mL'),
          result('Thể tích rút',drawn,'mL'),result('Thể tích cuối với glucose 5%',volume,'mL'),
          result('Glucose 5% cần thêm',volume-drawn,'mL'),
          result('Nồng độ truyền',v.concentration,'mg/mL'),result('Thời gian',v.minutes,'phút'),
          result('Tốc độ',volume/(v.minutes/60),'mL/giờ')];
      },
      explain(){return {steps:['Dược thư mục 10.2 và nhãn AmBisome: dùng nước vô khuẩn pha tiêm để hoàn nguyên, glucose 5% để pha loãng, không dùng NaCl 0,9%.','Nhãn AmBisome và RCH: màng lọc đi kèm 5 µm khi pha loãng, một màng cho mỗi lọ. Nếu dùng màng lọc trên dây truyền, lỗ lọc trung bình không dưới 1 µm.',
        'Làm tròn lên số lọ để chuẩn bị. Khối lượng thuốc và thể tích được tính từ liều không làm tròn.']};}
    }
  ];
}
