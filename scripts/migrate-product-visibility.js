import 'dotenv/config';
import { MongoClient } from 'mongodb';
const apply=process.argv.includes('--apply');
if(!process.env.MONGO_URI || !process.env.MONGO_DATABASE_NAME) throw new Error('MongoDB configuration required');
if(apply && !process.argv.includes('--backup-confirmed')) throw new Error('Back up MongoDB and stop writes; pass --backup-confirmed to apply');
const client=new MongoClient(process.env.MONGO_URI);
try {
 await client.connect();
 const products=client.db(process.env.MONGO_DATABASE_NAME).collection('products');
 const filter={visibility:{$type:'string',$regex:'^\\s*(public|private)\\s*$',$options:'i'}};
 const cursor=products.find(filter,{projection:{visibility:1}});
 let candidates=0,modified=0;
 for await(const row of cursor){
  const normalized=row.visibility.trim().toUpperCase();
  if(normalized===row.visibility)continue;
  candidates++;
  if(apply){const result=await products.updateOne({_id:row._id,visibility:row.visibility},{$set:{visibility:normalized}});modified+=result.modifiedCount;}
 }
 console.log(JSON.stringify({mode:apply?'apply':'dry-run',candidates,modified}));
} finally {await client.close();}
