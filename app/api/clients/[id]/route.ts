import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Client from '@/lib/models/Client'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (user.role==='viewer') return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const body = await req.json()
    const client = await Client.findOneAndUpdate({_id:params.id,tenantId:user.tenantId},body,{new:true})
    if (!client) return NextResponse.json({error:'Not found'},{status:404})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'UPDATE_CLIENT',resource:'client',resourceId:params.id})
    return NextResponse.json({client})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (!['owner','admin'].includes(user.role)) return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const client = await Client.findOneAndDelete({_id:params.id,tenantId:user.tenantId})
    if (!client) return NextResponse.json({error:'Not found'},{status:404})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'DELETE_CLIENT',resource:'client',resourceId:params.id,details:{name:client.name}})
    return NextResponse.json({success:true})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}
