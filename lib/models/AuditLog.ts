import mongoose, { Schema, Document } from 'mongoose'
export interface IAuditLog extends Document {
  tenantId:mongoose.Types.ObjectId; userId:mongoose.Types.ObjectId; userName:string
  action:string; resource:string; resourceId?:string; details?:Record<string,unknown>; createdAt:Date
}
const S = new Schema<IAuditLog>({
  tenantId:   { type:Schema.Types.ObjectId, ref:'Tenant', required:true },
  userId:     { type:Schema.Types.ObjectId, ref:'User', required:true },
  userName:   { type:String, required:true },
  action:     { type:String, required:true },
  resource:   { type:String, required:true },
  resourceId: String,
  details:    Schema.Types.Mixed,
}, { timestamps:true, versionKey:false })
S.index({ tenantId:1, createdAt:-1 })
export default mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', S)
