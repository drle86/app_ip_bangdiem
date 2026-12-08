
// v0.8.11d - Calculation Engine
function normalizeNumericSign(text) {
  return text.replace(/^(\s*)[\u2212\uFE63\uFF0D\u2010-\u2013]/, '$1-');
}

function calcParse(raw, field) {
  if (raw === null || raw === undefined ||
      (typeof raw === 'string' && !raw.trim())) {
    return {status:'missing'};
  }
  if (field.type === 'select') {
    return typeof raw === 'string' &&
      Array.isArray(field.options) &&
      field.options.some(o => o.value === raw)
      ? {status:'ok',value:raw}
      : {status:'invalid'};
  }
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return {status:'invalid'};
  }
  const text = normalizeNumericSign(String(raw).trim()).replace(',', '.');
  const value = Number(text);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ||
      !Number.isFinite(value) ||
      (field.integer === true && !Number.isInteger(value)) ||
      (field.min !== undefined && value < field.min) ||
      (field.max !== undefined && value > field.max) ||
      (field.allowZero !== true && value === 0) ||
      (field.allowNegative !== true && value < 0)) {
    return {status:'invalid'};
  }
  return {status:'ok',value};
}

function calcRun(item, rawValues, {explicit = false} = {}) {
  if (!item || item.planned || !Array.isArray(item.fields) ||
      typeof item.calculate !== 'function') {
    return {status:'unavailable'};
  }
  const values = Object.create(null);
  for (const field of item.fields) {
    if (field.when && !field.when(values)) continue;
    const raw = rawValues?.[field.id];
    if (item.medication && field.type !== 'select' &&
        (typeof raw === 'string' && /^[+-]?[1-9]\d{0,2}[.,]\d{3}$/.test(raw.trim()))) {
      return {status:'invalid',field:field.label,reason:'ambiguous-separator'};
    }
    const parsed = calcParse(raw,field);
    if (parsed.status === 'missing' &&
        (field.optional || (field.legacyDefault && !explicit))) {
      if (field.legacyDefault) values[field.id] = field.legacyDefault;
      continue;
    }
    if (parsed.status === 'ok' && item.medication &&
        ((field.integer && !Number.isSafeInteger(parsed.value)) ||
          (parsed.value === 0 && typeof raw === 'string' && /[1-9]/.test(raw)))) {
      return {status:'invalid',field:field.label};
    }
    if (parsed.status !== 'ok') {
      return {status:parsed.status,field:field.label};
    }
    values[field.id] = parsed.value;
  }
  try {
    const results = item.calculate(values);
    if (!Array.isArray(results) || !results.length ||
        !results.every(r =>
          r && typeof r.label === 'string' &&
          typeof r.unit === 'string' &&
          Number.isFinite(r.value) &&
          (r.value > 0 ||
            (r.value === 0 && item.allowZeroResult === true) ||
            (r.value < 0 && item.allowNegativeResult === true))
        )) {
      return {status:'error'};
    }
    return {status:'ok',values,results,...item.explain?.(values,results)};
  } catch {
    return {status:'error'};
  }
}
