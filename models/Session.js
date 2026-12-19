import mongoose from 'mongoose';
const S=new mongoose.Schema({token:{type:String,unique:true,required:true},user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},role:{type:String,required:true},expiresAt:{type:Date,required:true}},{timestamps:true});S.index({expiresAt:1},{expireAfterSeconds:0});export default mongoose.models.Session||mongoose.model('Session',S);
