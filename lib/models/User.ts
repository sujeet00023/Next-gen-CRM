import mongoose, { Schema, Document } from 'mongoose'
import bcrypt from 'bcryptjs'
export interface IUser extends Document {
  name:string; email:string; password:string; tenantId:mongoose.Types.ObjectId
  role:'owner'|'admin'|'member'|'viewer'; isActive:boolean; lastLogin?:Date; createdAt:Date
  comparePassword(p:string): Promise<boolean>
}
const S = new Schema<IUser>({
  name:     { type:String, required:true, trim:true },
  email:    { type:String, required:true, lowercase:true, trim:true },
  password: { type:String, required:true, select:false },
  tenantId: { type:Schema.Types.ObjectId, ref:'Tenant', required:true },
  role:     { type:String, enum:['owner','admin','member','viewer'], default:'member' },
  isActive: { type:Boolean, default:true },
  lastLogin: Date,
}, { timestamps:true })
S.index({ email:1, tenantId:1 }, { unique:true })
S.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12); next()
})
S.methods.comparePassword = function(p:string) { return bcrypt.compare(p, this.password) }
export default mongoose.models.User || mongoose.model<IUser>('User', S)
