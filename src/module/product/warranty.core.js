export function normalizeWarranty(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') value = value.trim().replace(/[۰-۹٠-٩]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.includes(c) ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(c) : '٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '') throw new Error('Warranty must be a non-negative integer number of months', {cause:{code:400}});
  const months = Number(value);
  if (!Number.isSafeInteger(months) || months < 0) throw new Error('Warranty must be a non-negative integer number of months', {cause:{code:400}});
  return months;
}
export const hasWarranty = value => value === true || (typeof value === 'number' && value > 0);
