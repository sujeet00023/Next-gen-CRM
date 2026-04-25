import mongoose, { Schema, Document } from 'mongoose'
export interface IClient extends Document {
  tenantId:mongoose.Types.ObjectId; name:string; email:string; phone?:string
  company?:string; city?:string; status:'active'|'inactive'|'lead'
  totalRevenue:number; notes?:string; createdBy:mongoose.Types.ObjectId; createdAt:Date
}
const S = new Schema<IClient>({
  tenantId:     { type:Schema.Types.ObjectId, ref:'Tenant', required:true },
  name:         { type:String, required:true, trim:true },
  email:        { type:String, required:true, lowercase:true },
  phone:        String, company: String, city: String,
  status:       { type:String, enum:['active','inactive','lead'], default:'lead' },
  totalRevenue: { type:Number, default:0 },
  notes:        String,
  createdBy:    { type:Schema.Types.ObjectId, ref:'User', required:true },
}, { timestamps:true })
S.index({ tenantId:1 }); S.index({ tenantId:1, status:1 })
export default mongoose.models.Client || mongoose.model<IClient>('Client', S)
