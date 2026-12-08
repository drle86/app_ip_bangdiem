// Danh mục ứng viên. Chỉ chứa danh tính và phân nhóm, không chứa liều.
const DRUG_GROUPS = [
  {
    "id": "penicillin",
    "title": "Penicillin"
  },
  {
    "id": "cephalosporin",
    "title": "Cephalosporin và nhóm liên quan"
  },
  {
    "id": "carbapenem",
    "title": "Carbapenem, monobactam và phối hợp liên quan"
  },
  {
    "id": "aminoglycoside",
    "title": "Aminoglycoside"
  },
  {
    "id": "glycopeptide",
    "title": "Glycopeptide, Lipoglycopeptide và Lipopeptide"
  },
  {
    "id": "polymyxin",
    "title": "Polymyxin"
  },
  {
    "id": "macrolide",
    "title": "Macrolide và nhóm liên quan"
  },
  {
    "id": "quinolone",
    "title": "Quinolone"
  },
  {
    "id": "tetracycline",
    "title": "Tetracycline và dẫn xuất"
  },
  {
    "id": "antibacterial",
    "title": "Kháng sinh khác"
  },
  {
    "id": "tb",
    "title": "Chống lao"
  },
  {
    "id": "antifungal",
    "title": "Kháng nấm"
  },
  {
    "id": "antiviral",
    "title": "Kháng virus"
  },
  {
    "id": "vasoactive",
    "title": "Vận mạch"
  },
  {
    "id": "sedation",
    "title": "An thần và giảm đau thủ thuật"
  },
  {
    "id": "neuromuscular",
    "title": "Giãn cơ"
  },
  {
    "id": "antiepileptic",
    "title": "Chống động kinh"
  },
  {
    "id": "respiratory",
    "title": "Hô hấp"
  },
  {
    "id": "digestive",
    "title": "Tiêu hóa"
  },
  {
    "id": "analgesic",
    "title": "Giảm đau, hạ sốt"
  },
  {
    "id": "corticoid",
    "title": "Corticoid"
  },
  {
    "id": "endocrine",
    "title": "Nội tiết, chuyển hóa"
  },
  {
    "id": "fluids",
    "title": "Dịch truyền, điện giải"
  }
];
const drugCandidateNames = {
  "penicillin": "Benzylpenicillin|Benzathine benzylpenicillin|Oxacillin|Cloxacillin|Dicloxacillin|Nafcillin|Ampicillin|Amoxicillin|Ampicillin/sulbactam|Amoxicillin/clavulanic acid|Piperacillin|Piperacillin/tazobactam|Temocillin|Pivmecillinam",
  "cephalosporin": "Cefazolin|Cefalexin|Cefadroxil|Cefuroxime|Cefoxitin|Cefotaxime|Ceftriaxone|Ceftazidime|Cefixime|Cefpodoxime|Ceftibuten|Cefdinir|Cefoperazone|Cefoperazone/sulbactam|Cefepime|Ceftaroline fosamil|Ceftobiprole medocaril|Ceftolozane/tazobactam|Ceftazidime/avibactam|Cefepime/enmetazobactam|Cefiderocol",
  "carbapenem": "Imipenem/cilastatin|Meropenem|Ertapenem|Doripenem|Meropenem/vaborbactam|Imipenem/cilastatin/relebactam|Aztreonam|Aztreonam/avibactam|Sulbactam/durlobactam",
  "aminoglycoside": "Gentamicin|Tobramycin|Amikacin|Streptomycin|Plazomicin|Neomycin|Paromomycin",
  "glycopeptide": "Vancomycin|Teicoplanin|Telavancin|Dalbavancin|Oritavancin|Daptomycin",
  "polymyxin": "Colistimethate sodium|Polymyxin B",
  "macrolide": "Azithromycin|Clarithromycin|Erythromycin|Spiramycin|Roxithromycin|Fidaxomicin|Clindamycin",
  "quinolone": "Ciprofloxacin|Levofloxacin|Moxifloxacin|Ofloxacin|Norfloxacin|Delafloxacin",
  "tetracycline": "Doxycycline|Minocycline|Tigecycline|Omadacycline|Eravacycline|Sarecycline",
  "antibacterial": "Linezolid|Tedizolid phosphate|Trimethoprim|Sulfamethoxazole/trimethoprim|Sulfadiazine|Fosfomycin|Nitrofurantoin|Metronidazole|Tinidazole|Ornidazole|Chloramphenicol|Fusidic acid|Rifaximin|Mupirocin|Ozenoxacin|Lefamulin",
  "tb": "Isoniazid|Rifampicin|Pyrazinamide|Ethambutol|Rifabutin|Rifapentine|Bedaquiline|Delamanid|Pretomanid|Clofazimine|Cycloserine|Ethionamide|Prothionamide|Aminosalicylic acid|Terizidone",
  "antifungal": "Amphotericin B|Nystatin|Fluconazole|Itraconazole|Voriconazole|Posaconazole|Isavuconazonium sulfate|Caspofungin|Micafungin|Anidulafungin|Rezafungin|Flucytosine|Terbinafine|Griseofulvin|Ibrexafungerp",
  "antiviral": "Aciclovir|Valaciclovir|Famciclovir|Ganciclovir|Valganciclovir|Foscarnet|Cidofovir|Letermovir|Maribavir|Oseltamivir|Peramivir|Baloxavir marboxil|Remdesivir|Nirmatrelvir/ritonavir|Ribavirin|Tenofovir disoproxil|Lamivudine",
  "vasoactive": "Epinephrine|Norepinephrine|Dopamine|Dobutamine|Milrinone|Vasopressin|Phenylephrine|Terlipressin|Levosimendan|Isoprenaline",
  "sedation": "Midazolam|Diazepam|Lorazepam|Dexmedetomidine|Ketamine|Propofol|Etomidate|Thiopental|Chloral hydrate|Fentanyl|Remifentanil|Morphine",
  "neuromuscular": "Rocuronium|Vecuronium|Cisatracurium|Atracurium|Suxamethonium|Pancuronium",
  "antiepileptic": "Levetiracetam|Phenytoin|Fosphenytoin|Phenobarbital|Valproic acid|Carbamazepine|Oxcarbazepine|Lamotrigine|Topiramate|Lacosamide|Clobazam|Clonazepam|Ethosuximide|Vigabatrin|Zonisamide|Perampanel|Rufinamide",
  "respiratory": "Salbutamol|Terbutaline|Ipratropium bromide|Tiotropium bromide|Formoterol|Salmeterol|Montelukast|Aminophylline|Caffeine citrate|Dornase alfa|Poractant alfa|Beractant",
  "digestive": "Ondansetron|Metoclopramide|Domperidone|Omeprazole|Esomeprazole|Lansoprazole|Pantoprazole|Famotidine|Sucralfate|Lactulose|Macrogol|Bisacodyl|Ursodeoxycholic acid|Octreotide",
  "analgesic": "Paracetamol|Ibuprofen|Naproxen|Diclofenac|Ketorolac|Celecoxib|Acetylsalicylic acid|Tramadol|Oxycodone",
  "corticoid": "Hydrocortisone|Cortisone acetate|Prednisone|Prednisolone|Methylprednisolone|Dexamethasone|Betamethasone|Budesonide|Fluticasone propionate|Beclometasone dipropionate|Mometasone furoate|Fludrocortisone|Triamcinolone acetonide",
  "endocrine": "Insulin human|Insulin glargine|Levothyroxine|Methimazole|Desmopressin|Glucagon|Diazoxide|Metformin",
  "fluids": "Sodium chloride|Potassium chloride|Calcium gluconate|Calcium chloride|Magnesium sulfate|Sodium bicarbonate|Potassium phosphate|Glucose"
};

const drugCandidateMetadata = {
  'Ceftriaxone': {brands:['Rocephin']},
  'Amoxicillin/clavulanic acid': {nameVi:'Amoxicillin/acid clavulanic',brands:['Augmentin']},
  'Paracetamol': {aliases:['acetaminophen'],brands:['Tylenol']},
  'Epinephrine': {nameVi:'Adrenalin',aliases:['adrenaline']},
  'Norepinephrine': {nameVi:'Noradrenalin',aliases:['noradrenaline']},
  'Rifampicin': {aliases:['rifampin']},
  'Aminosalicylic acid': {nameVi:'Acid para-aminosalicylic',aliases:['PAS','para-aminosalicylic acid']},
  'Suxamethonium': {aliases:['succinylcholine']},
  'Salbutamol': {aliases:['albuterol'],brands:['Ventolin']},
  'Aciclovir': {aliases:['acyclovir']},
  'Daptomycin': {pharmacologicalClass:'Lipopeptide'},
  'Colistimethate sodium': {aliases:['CMS','colistimethat natri'],formulations:[
    {id:'cms-iv',name:'Đường tĩnh mạch',routes:['iv']},
    {id:'cms-inhaled',name:'Đường khí dung',routes:['inhaled']}
  ]},
  'Amphotericin B': {formulations:[
    {id:'deoxycholate',name:'Deoxycholate'},
    {id:'liposomal',name:'Liposomal',brands:['AmBisome']},
    {id:'lipid-complex',name:'Lipid complex'},
    {id:'colloidal-dispersion',name:'Colloidal dispersion'}
  ]},
  'Amikacin': {secondaryGroupIds:['tb']},
  'Streptomycin': {secondaryGroupIds:['tb']},
  'Levofloxacin': {secondaryGroupIds:['tb']},
  'Moxifloxacin': {secondaryGroupIds:['tb']},
  'Linezolid': {secondaryGroupIds:['tb']},
  'Meropenem': {secondaryGroupIds:['tb']},
  'Imipenem/cilastatin': {secondaryGroupIds:['tb']},
  'Diazepam': {secondaryGroupIds:['antiepileptic']},
  'Lorazepam': {secondaryGroupIds:['antiepileptic']},
  'Fentanyl': {secondaryGroupIds:['analgesic']},
  'Morphine': {secondaryGroupIds:['analgesic']},
  'Budesonide': {secondaryGroupIds:['respiratory']},
  'Fluticasone propionate': {secondaryGroupIds:['respiratory']},
  'Sodium chloride': {nameVi:'Natri clorid'},
  'Potassium chloride': {nameVi:'Kali clorid'},
  'Glucose': {nameVi:'Glucose',aliases:['dextrose']}
};

const DRUG_CANDIDATES = Object.entries(drugCandidateNames).flatMap(([primaryGroupId,names]) =>
  names.split('|').map(inn => ({
    id: inn.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
    inn, nameVi:null, aliases:[], brands:[], primaryGroupId, secondaryGroupIds:[],
    pharmacologicalClass:null, formulations:[], regimens:[], reviewStatus:'candidate',
    clinical:'unvalidated',
    ...drugCandidateMetadata[inn]
  }))
);
