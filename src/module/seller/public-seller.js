import {ObjectId} from 'mongodb';
import db from '../../config/mongodb.config.js';
export async function publicSeller(id){
 if(!ObjectId.isValid(id))throw new Error('Seller not found',{cause:{code:404}});
 let seller=await db.collection('users').findOne({_id:new ObjectId(id)});
 if(!seller){const old=await db.collection('stores').findOne({_id:new ObjectId(id)});if(old?.user)seller=await db.collection('users').findOne({_id:new ObjectId(String(old.user))});}
 if(!seller || !(seller.is_seller || ['seller','admin','root'].includes(seller.role)) || String(seller.seller_active_status||'active').toLowerCase()==='inactive')throw new Error('Seller not found',{cause:{code:404}});
 return {_id:seller._id,firstname:seller.firstname||{},lastname:seller.lastname||{},seller_trust:seller.seller_trust===true};
}
export async function publicSellerController(req,res){try{res.json({success:true,body:await publicSeller(req.params.id)});}catch(e){res.status(e.cause?.code||500).json({success:false,body:null,message:e.message});}}
