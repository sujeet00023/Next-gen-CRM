import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (!['owner','admin'].includes(user.role)) return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const {role} = await req.json()
    const member = await User.findOneAndUpdate({_id:params.id,tenantId:user.tenantId},{role},{new:true}).select('-password')
    if (!member) return NextResponse.json({error:'Not found'},{status:404})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'UPDATE_MEMBER',resource:'team',resourceId:params.id,details:{role}})
    return NextResponse.json({member})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = requireAuth(req)
    if (user.role!=='owner') return NextResponse.json({error:'Forbidden'},{status:403})
    if (params.id===user.userId) return NextResponse.json({error:'Cannot remove yourself'},{status:400})
    await dbConnect()
    await User.findOneAndUpdate({_id:params.id,tenantId:user.tenantId},{isActive:false})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'REMOVE_MEMBER',resource:'team',resourceId:params.id})
    return NextResponse.json({success:true})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}
