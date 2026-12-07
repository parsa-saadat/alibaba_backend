import assert from 'node:assert/strict';
import {tables} from './review-db.mjs';
import {updateProductService} from '../src/module/product/product.service.js';
const id='507f1f77bcf86cd799439015',sid='507f1f77bcf86cd799439013',uid='507f1f77bcf86cd799439020';
tables.users=[{_id:uid,role:'admin'}];tables.stores=[{_id:sid,user:uid}];tables.products=[{_id:id,store_id:sid,seller_id:uid,name:'Receiver',brand:'Brand',price:{amount:100,currency:'USD'},status:'ACTIVE',visibility:'PUBLIC',stock:10,dimensions:{width:{value:10,unit:'CM'},height:{value:10,unit:'CM'}},weight:{value:200,unit:'G'},key_attributes:[]}];
for(const key_attributes of [[{name:'IP Rating',value:'IP67'}],[{name:'درجه حفاظت',value:'ضد آب IP67'}],Array.from({length:8},(_,i)=>({name:'Feature '+i,value:'Value '+i})),[]]){
 await updateProductService(id,{key_attributes},{_id:uid,role:'admin'});
 assert.deepEqual(tables.products[0].key_attributes,key_attributes);
}
await assert.rejects(()=>updateProductService(id,{key_attributes:[{name:'Missing value',value:''}]},{_id:uid,role:'admin'}));
await assert.rejects(()=>updateProductService(id,{key_attributes:Array.from({length:9},()=>({name:'x',value:'y'}))},{_id:uid,role:'admin'}));
assert.deepEqual(tables.products[0].name,{en:'Receiver'});
await updateProductService(id,{name:{fa:'گیرنده'}},{_id:uid,role:'admin'});
assert.equal(tables.products[0].name.en,'Receiver');
assert.equal(tables.products[0].name.fa,'گیرنده');
// Attribute-only edits must not crash on legacy products without measurements.
delete tables.products[0].dimensions;
await updateProductService(id,{key_attributes:[{name:'کیفیت',value:'IP67'}]},{_id:uid,role:'admin'});
assert.equal(tables.products[0].dimensions.width.value,null);
console.log('PASS actual product update service: English/Persian attributes, 8 rows, explicit clear; partial/9 rows rejected');

const attrs=[{name:{en:' Accuracy ',fa:'',ar:null,tr:' '},value:{en:' 2 mm ',fa:' ',ar:'',tr:null}},{name:{},value:{}}];
for(const visibility of ['public','PRIVATE',' Public ','pRiVaTe']) {
 await updateProductService(id,{visibility,key_attributes:attrs},{_id:uid,role:'admin'});
 assert.equal(tables.products[0].visibility,visibility.trim().toUpperCase());
 assert.deepEqual(tables.products[0].key_attributes,[{name:{en:'Accuracy'},value:{en:'2 mm'}}]);
}
tables.products[0].visibility='public';
await updateProductService(id,{stock:11},{_id:uid,role:'admin'});
assert.equal(tables.products[0].visibility,'PUBLIC');
await assert.rejects(()=>updateProductService(id,{visibility:'invalid'},{_id:uid,role:'admin'}));
console.log('PASS V54 empty locales/rows, saved pairs, uppercase visibility, unrelated edit repair');

// Reproduce the HTTP request adapter BEFORE the product service, not just a
// direct service invocation. No credentials or production IDs are needed.
const {domainDocument,fieldDocument}=await import('../src/utils/helpers/content-fields.helper.js');
const {validateAttributes}=await import('../src/module/product/attributes.core.js');
const {deriveContent}=await import('../src/utils/helpers/localization.helper.js');
const rows=[
 ['GNSS Channels','تعداد کانال GNSS','قنوات GNSS','GNSS Kanalları','1408','۱۴۰۸','1408','1408'],
 ['Constellations','ماهواره‌ها','الأقمار','Takımyıldızlar','GPS, GLONASS, Galileo, BeiDou, QZSS','GPS، GLONASS، Galileo، BeiDou، QZSS','GPS، GLONASS، Galileo، BeiDou، QZSS','GPS, GLONASS, Galileo, BeiDou, QZSS'],
 ['RTK Horizontal Accuracy','دقت افقی RTK','الدقة الأفقية RTK','RTK Yatay Doğruluk','8 mm + 1 ppm','۸ میلی‌متر + ۱ ppm','8 مم + 1 ppm','8 mm + 1 ppm'],
 ['Static Horizontal Accuracy','دقت افقی استاتیک','الدقة الأفقية الاستاتيكية','Statik Yatay Doğruluk','2.5 mm + 0.5 ppm','۲.۵ میلی‌متر + ۰.۵ ppm','2.5 مم + 0.5 ppm','2.5 mm + 0.5 ppm'],
 ['UHF Radio Power','توان رادیو UHF','قدرة راديو UHF','UHF Telsiz Gücü','2 W','۲ وات','2 واط','2 W'],
 ['Battery Life (RTK)','عمر باتری (RTK)','عمر البطارية (RTK)','Pil Ömrü (RTK)','Up to 12 hours','تا ۱۲ ساعت','حتى 12 ساعة','12 saate kadar'],
 ['Ingress Protection','حفاظت ورود','حماية الدخول','Giriş Koruması','IP67','IP67','IP67','IP67'],
 ['Internal Memory','حافظه داخلی','الذاكرة الداخلية','Dahili Bellek','8 GB','۸ گیگابایت','8 جيجابايت','8 GB']
];
const codes=['en','fa','ar','tr'];
const exact=rows.map(r=>({name:Object.fromEntries(codes.map((c,i)=>[c,r[i]])),value:Object.fromEntries(codes.map((c,i)=>[c,r[i+4]]))}));
const request={name:{en:'ComNav Mars Pro',fa:'کامناو Mars Pro'},key_attributes:exact,visibility:'PUBLIC'};
const adapted=domainDocument(request);
assert.equal(adapted.name,'ComNav Mars Pro');
assert.deepEqual(validateAttributes(adapted.key_attributes),exact);
assert.deepEqual(deriveContent(adapted,'product').key_attributes,exact);
await updateProductService(id,adapted,{_id:uid,role:'admin'});
assert.deepEqual(tables.products[0].key_attributes,exact);
assert.deepEqual(fieldDocument(domainDocument({key_attributes:exact}),null,'en',true).key_attributes,exact);
assert.deepEqual(domainDocument({items:[request]}).items[0].key_attributes,exact);
assert.deepEqual(domainDocument(domainDocument(request)).key_attributes,exact);
await assert.rejects(()=>updateProductService(id,domainDocument({key_attributes:[{name:{en:'x'},value:{fa:'y'}}]}),{_id:uid,role:'admin'}), /Attribute row 1/);
console.log('PASS V55: supplied 8-row multilingual attributes through request adapter, deriveContent, update persistence, read roundtrip, nested and repeated conversion; incomplete locales still rejected');
