import mongoose, { Schema, Document } from 'mongoose'
export interface IInvoiceItem { description:string; quantity:number; unitPrice:number; total:number }
export interface IInvoice extends Document {
  tenantId:mongoose.Types.ObjectId; invoiceNumber:string; clientId:mongoose.Types.ObjectId
  items:IInvoiceItem[]; subtotal:number; tax:number; taxRate:number; total:number
  status:'draft'|'sent'|'paid'|'overdue'|'cancelled'; dueDate:Date; paidAt?:Date
  notes?:string; createdBy:mongoose.Types.ObjectId; createdAt:Date
}
const ItemS = new Schema<IInvoiceItem>({ description:{type:String,required:true}, quantity:{type:Number,required:true}, unitPrice:{type:Number,required:true}, total:{type:Number,required:true} })
const S = new Schema<IInvoice>({
  tenantId:      { type:Schema.Types.ObjectId, ref:'Tenant', required:true },
  invoiceNumber: { type:String, required:true },
  clientId:      { type:Schema.Types.ObjectId, ref:'Client', required:true },
  items:         [ItemS],
  subtotal:      { type:Number, required:true },
  tax:           { type:Number, default:0 },
  taxRate:       { type:Number, default:18 },
  total:         { type:Number, required:true },
  status:        { type:String, enum:['draft','sent','paid','overdue','cancelled'], default:'draft' },
  dueDate:       { type:Date, required:true },
  paidAt:        Date, notes: String,
  createdBy:     { type:Schema.Types.ObjectId, ref:'User', required:true },
}, { timestamps:true })
S.index({ tenantId:1, invoiceNumber:1 }, { unique:true })
export default mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', S)
