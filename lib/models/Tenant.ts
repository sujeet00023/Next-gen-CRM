import mongoose, { Schema, Document } from 'mongoose'
export interface ITenant extends Document {
  name: string; slug: string; plan: 'free'|'pro'|'enterprise'; planExpiresAt?: Date; createdAt: Date
}
const S = new Schema<ITenant>({
  name: { type:String, required:true, trim:true },
  slug: { type:String, required:true, unique:true, lowercase:true },
  plan: { type:String, enum:['free','pro','enterprise'], default:'free' },
  planExpiresAt: Date,
}, { timestamps: true })
export default mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', S)
