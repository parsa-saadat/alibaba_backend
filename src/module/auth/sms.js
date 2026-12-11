export async function sendSms(phone,code){
 const url=process.env.SMS_WEBHOOK_URL;
 if(!url || !process.env.SMS_WEBHOOK_TOKEN)throw new Error('SMS service is not configured',{cause:{code:503}});
 if(new URL(url).protocol!=='https:')throw new Error('SMS service requires HTTPS',{cause:{code:503}});
 try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.SMS_WEBHOOK_TOKEN}`},body:JSON.stringify({phone,code}),signal:AbortSignal.timeout(10000)});const body=await response.json();if(!response.ok||body.success!==true)throw new Error('delivery rejected');}
 catch{throw new Error('SMS delivery failed; please try again later',{cause:{code:503}});}
}
