// Engine độc lập cho danh mục và kiểm tra cấu trúc chế độ liều.
function drugNormalize(text) {
  return String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
}

function drugSearchText(drug, groups) {
  const groupIds = [drug.primaryGroupId,...drug.secondaryGroupIds];
  return [drug.inn,drug.nameVi,...drug.aliases,...drug.brands,
    ...drug.formulations.flatMap(form=>[form.name,...(form.brands ?? [])]),
    ...groups.filter(group=>groupIds.includes(group.id)).map(group=>group.title)
  ].filter(Boolean).join(' ');
}

function validateDrugCatalog(drugs, groups) {
  const errors = [];
  const ids = new Set(), names = new Set();
  const groupIds = new Set(groups.map(group=>group.id));
  for (const drug of drugs) {
    const name = drugNormalize(drug.inn);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(drug.id) || ids.has(drug.id)) errors.push('id:'+drug.id);
    if (!name || names.has(name)) errors.push('inn:'+drug.inn);
    if (![drug.primaryGroupId,...drug.secondaryGroupIds].every(id=>groupIds.has(id))) {
      errors.push('group:'+drug.id);
    }
    ids.add(drug.id);
    names.add(name);
  }
  return errors;
}

function validateDrugRegimen(regimen) {
  if (!regimen || typeof regimen !== 'object') return ['regimen'];
  const errors = [];
  const text = value=>typeof value==='string' && Boolean(value.trim());
  const source = regimen.source;
  if (!source || ![source.title,source.publisher,source.locator].every(text) ||
      !Number.isInteger(source.year) || source.year < 1900 || !(text(source.version) || text(source.date)) ||
      !(text(source.url) || text(source.documentId))) errors.push('source');
  if (![regimen.indication,regimen.route,regimen.evidenceLimit].every(text) ||
      !text(regimen.approval?.jurisdiction) ||
      !['approved','not-approved','unknown'].includes(regimen.approval.status) ||
      !['yes','no','unknown'].includes(regimen.offLabel) ||
      !['draft','verified'].includes(regimen.reviewStatus)) errors.push('scope');
  const validRange = (range,units) => range && units.includes(range.unit) &&
    [range.min,range.max].every(value=>value===null || (Number.isFinite(value) && value>=0)) &&
    (range.min===null || range.max===null || range.min<range.max ||
      (range.min===range.max && range.includeMin && range.includeMax)) &&
    typeof range.includeMin==='boolean' && typeof range.includeMax==='boolean';
  if (!validRange(regimen.age,['day','month','year'])) errors.push('age');
  if (regimen.weight && !validRange(regimen.weight,['kg'])) errors.push('weight');
  const validAmount = (amount,bases) => amount &&
    ['g','mg','mcg','ng','mL','unit','IU','mmol','mEq'].includes(amount.unit) &&
    bases.includes(amount.basis) && ['fixed','kg','m2'].includes(amount.normalizedBy) &&
    Number.isFinite(amount.value) && amount.value>0 &&
    (amount.ingredientId===undefined || text(amount.ingredientId)) &&
    (amount.quantityKind===undefined || ['ingredient','combination-total','cms-iu','cms-mass','cba-mass'].includes(amount.quantityKind)) &&
    (amount.quantityKind!=='ingredient' || text(amount.ingredientId)) &&
    (amount.quantityKind!=='cms-iu' || amount.unit==='IU') &&
    (!['cms-mass','cba-mass'].includes(amount.quantityKind) || ['g','mg','mcg','ng'].includes(amount.unit));
  const {min,max} = regimen.dose ?? {};
  const basis = ['per-dose','per-day','per-hour','per-minute'];
  if ((!min && !max) || (min && !validAmount(min,basis)) || (max && !validAmount(max,basis)) ||
      (min && max && (['unit','basis','normalizedBy','quantityKind','ingredientId'].some(key=>min[key]!==max[key]) ||
        min.value>max.value))) errors.push('dose');
  if (regimen.maxPerDose && !validAmount(regimen.maxPerDose,['per-dose'])) errors.push('maxPerDose');
  if (regimen.maxPerDay && !validAmount(regimen.maxPerDay,['per-day'])) errors.push('maxPerDay');
  const duration = value=>Number.isFinite(value.value) && value.value>0 &&
    ['minute','hour','day'].includes(value.unit);
  if (regimen.formulationId != null && !text(regimen.formulationId)) errors.push('formulationId');
  if (regimen.phase != null && !['loading','maintenance'].includes(regimen.phase)) errors.push('phase');
  if (regimen.interval != null && !duration(regimen.interval)) errors.push('interval');
  if (regimen.infusionTime != null && !duration(regimen.infusionTime)) errors.push('infusionTime');
  if (regimen.corticoidPurpose != null &&
      !['anti-inflammatory','replacement','stress','pulse'].includes(regimen.corticoidPurpose)) {
    errors.push('corticoidPurpose');
  }
  if (regimen.protocol != null &&
      ![regimen.protocol.id,regimen.protocol.version].every(text)) errors.push('protocol');
  if (regimen.renalAdjustment != null && !text(regimen.renalAdjustment.condition)) errors.push('renalAdjustment');
  if (regimen.dialysis != null && !text(regimen.dialysis.modality)) errors.push('dialysis');
  return errors;
}

function drugLibraryItems(drugs,groups) {
  const labels = new Map(groups.map(group=>[group.id,group.title]));
  return drugs.map(drug=>({
    ...drug,
    title:drug.inn,
    subtitle:[drug.nameVi,labels.get(drug.primaryGroupId),'Đang biên soạn'].filter(Boolean).join(' · '),
    keywords:drugSearchText(drug,groups),
    quality:{development:'planned',clinical:'unvalidated'}
  }));
}
