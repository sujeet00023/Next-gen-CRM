import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Invoice from '@/lib/models/Invoice'
import Client from '@/lib/models/Client'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (user.role==='viewer') return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const body = await req.json()
    const old = await Invoice.findOne({_id:params.id,tenantId:user.tenantId})
    if (!old) return NextResponse.json({error:'Not found'},{status:404})
    if (body.status==='paid'&&old.status!=='paid') {
      body.paidAt=new Date()
      await Client.findByIdAndUpdate(old.clientId,{$inc:{totalRevenue:old.total}})
    }
    if (body.status!=='paid'&&old.status==='paid') {
      await Client.findByIdAndUpdate(old.clientId,{$inc:{totalRevenue:-old.total}})
    }
    const invoice = await Invoice.findOneAndUpdate({_id:params.id,tenantId:user.tenantId},body,{new:true}).populate('clientId','name company')
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'UPDATE_INVOICE',resource:'invoice',resourceId:params.id,details:{status:body.status}})
    return NextResponse.json({invoice})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (!['owner','admin'].includes(user.role)) return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const invoice = await Invoice.findOneAndDelete({_id:params.id,tenantId:user.tenantId})
    if (!invoice) return NextResponse.json({error:'Not found'},{status:404})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'DELETE_INVOICE',resource:'invoice',resourceId:params.id})
    return NextResponse.json({success:true})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}
