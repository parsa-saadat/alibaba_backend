// Stable catalog ordering; call before pagination.
export function sortCatalog(products, order='newest') {
  const createdTime = p => {
    const explicit = Date.parse(p.create_at || p.created_at || '');
    return Number.isFinite(explicit) ? explicit : (/^[a-f0-9]{24}$/i.test(String(p._id)) ? parseInt(String(p._id).slice(0,8),16)*1000 : 0);
  };
  const newest = (a,b) => createdTime(b)-createdTime(a) || String(b._id).localeCompare(String(a._id));
  const effectiveAmount = p => Number(p.price?.amount || 0) * (1-(Number(p.discount?.percentage)>0 && (!p.discount?.expirationDate || new Date(p.discount.expirationDate)>new Date()) ? Number(p.discount.percentage):0)/100);
  const selectedOrder = String(order || 'newest');
  const sorter = {
    newest, oldest:(a,b)=>-newest(a,b),
    cheap:(a,b)=>effectiveAmount(a)-effectiveAmount(b),
    expensive:(a,b)=>effectiveAmount(b)-effectiveAmount(a),
    price_asc:(a,b)=>effectiveAmount(a)-effectiveAmount(b),
    price_desc:(a,b)=>effectiveAmount(b)-effectiveAmount(a),
    discount:(a,b)=>Number(b.discount?.percentage||0)-Number(a.discount?.percentage||0)
  }[selectedOrder] || newest;
  products.sort((a,b)=>sorter(a,b)||newest(a,b));
  return products;
}
