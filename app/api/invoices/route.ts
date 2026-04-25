import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Invoice from '@/lib/models/Invoice'
import Tenant from '@/lib/models/Tenant'
import Client from '@/lib/models/Client'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'
import { PLANS } from '@/lib/plans'
import mongoose from 'mongoose'

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req)
    await dbConnect()
    const { searchParams:sp } = new URL(req.url)
    const page=parseInt(sp.get('page')||'1'), limit=parseInt(sp.get('limit')||'15')
    const status=sp.get('status')||''
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const q: Record<string,unknown> = {tenantId:tid}
    if (status) q.status=status
    const [invoices,total] = await Promise.all([
      Invoice.find(q).populate('clientId','name company email').sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),
      Invoice.countDocuments(q),
    ])
    return NextResponse.json({invoices,total,page,totalPages:Math.ceil(total/limit)})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req)
    if (user.role==='viewer') return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const tenant = await Tenant.findById(user.tenantId)
    const plan = PLANS[tenant?.plan as keyof typeof PLANS]||PLANS.free
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const som = new Date(new Date().getFullYear(),new Date().getMonth(),1)
    const monthCount = await Invoice.countDocuments({tenantId:tid,createdAt:{$gte:som}})
    if (monthCount>=plan.maxInvoices) return NextResponse.json({error:`Invoice limit reached. Upgrade plan.`},{status:403})
    const {clientId,items,taxRate=18,dueDate,notes} = await req.json()
    const client = await Client.findOne({_id:clientId,tenantId:user.tenantId})
    if (!client) return NextResponse.json({error:'Client not found'},{status:404})
    const subtotal = items.reduce((s:number,i:{total:number})=>s+i.total,0)
    const tax = (subtotal*taxRate)/100
    const total = subtotal+tax
    const count = await Invoice.countDocuments({tenantId:tid})
    const invoiceNumber = `INV-${String(count+1).padStart(4,'0')}`
    const invoice = await Invoice.create({tenantId:user.tenantId,invoiceNumber,clientId,items,subtotal,tax,taxRate,total,dueDate,notes,createdBy:user.userId})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'CREATE_INVOICE',resource:'invoice',resourceId:invoice._id.toString(),details:{invoiceNumber,total,clientName:client.name}})
    return NextResponse.json({invoice},{status:201})
  } catch(e){ console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}
