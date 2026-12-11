import {validateIRPhoneSyntax} from '../../utils/validators/phone.validator.js';
export function normalizeAdvertiser(data, partial=false){
 const result={};
 if(!partial || data.advertiser_name!==undefined){
  if(typeof data.advertiser_name!=='string'||!data.advertiser_name.trim()||data.advertiser_name.trim().length>120)throw new Error('Advertiser name must contain 1–120 characters',{cause:{code:400}});
  result.advertiser_name=data.advertiser_name.trim();
 }
 if(!partial || data.contact_phone!==undefined){
  let phone=typeof data.contact_phone==='string'?data.contact_phone.trim().replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.includes(c)?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c))):'';
  if(phone.startsWith('0'))phone='+98'+phone.slice(1);
  if(!validateIRPhoneSyntax(phone))throw new Error('A valid advertiser mobile phone is required',{cause:{code:400}});
  result.contact_phone=phone;
 }
 return result;
}
