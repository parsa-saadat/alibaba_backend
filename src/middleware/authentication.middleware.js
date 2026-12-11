import jwt from 'jsonwebtoken';
import {ObjectId} from 'mongodb';
import db from '../config/mongodb.config.js';

// Standard Bearer credentials and legacy raw JWT headers share one verifier.
export function tokenValue(header){
 if(typeof header!=='string')return '';
 const token=header.trim().replace(/^Bearer\s+/i,'').trim();
 return token==='null'||token==='undefined'?'':token;
}
const deny=(res,status,message,error_code)=>res.status(status).json({success:false,status,body:null,message,error_code});
export function authenticateToken(req,res,next){
 const token=tokenValue(req.header('Authorization'));
 if(!token)return deny(res,401,'Access Denied: No Token Provided','AUTH_REQUIRED');
 try{const claims=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});if(!claims||typeof claims!=='object'||!ObjectId.isValid(String(claims._id||'')))throw Error('Invalid identity');req.user=claims;return next();}
 catch{return deny(res,401,'Access Denied: Invalid Token','AUTH_INVALID');}
}
export function optionalAuthenticateToken(req,res,next){
 req.user=null;const token=tokenValue(req.header('Authorization'));
 if(token)try{const claims=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});if(claims&&ObjectId.isValid(String(claims._id||'')))req.user=claims;}catch{}
 return next();
}
export const authorizeRoles=roles=>async(req,res,next)=>{
 const allowed=Array.isArray(roles)?roles:[roles];
 if(!req.user?._id||!ObjectId.isValid(String(req.user._id)))return deny(res,401,'Access Denied: No Token Provided','AUTH_REQUIRED');
 try{
  const user=await db.collection('users').findOne({_id:new ObjectId(String(req.user._id))});
  if(!user)return deny(res,401,'Access Denied: Invalid Token','AUTH_INVALID');
  if(!allowed.includes(user.role))return deny(res,403,'Access Denied: Insufficient Permissions','AUTH_FORBIDDEN');
  req.user={...req.user,role:user.role,is_seller:user.is_seller===true};return next();
 }catch{return deny(res,503,'Authentication service unavailable','AUTH_UNAVAILABLE');}
};
