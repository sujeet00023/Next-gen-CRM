import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import Tenant from '@/lib/models/Tenant'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'
import { PLANS } from '@/lib/plans'

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req)
    await dbConnect()
    const members = await User.find({tenantId:user.tenantId,isActive:true}).select('-password').sort({createdAt:1})
    return NextResponse.json({members})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req)
    if (!['owner','admin'].includes(user.role)) return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const tenant = await Tenant.findById(user.tenantId)
    const plan = PLANS[tenant?.plan as keyof typeof PLANS]||PLANS.free
    const count = await User.countDocuments({tenantId:user.tenantId,isActive:true})
    if (count>=plan.maxMembers) return NextResponse.json({error:`Team limit reached. Upgrade plan.`},{status:403})
    const {name,email,password,role} = await req.json()
    const exists = await User.findOne({email,tenantId:user.tenantId})
    if (exists) return NextResponse.json({error:'Email already in team'},{status:409})
    const member = await User.create({name,email,password:password||'NexCRM@123',tenantId:user.tenantId,role:role||'member'})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'INVITE_MEMBER',resource:'team',resourceId:member._id.toString(),details:{name,email,role}})
    return NextResponse.json({member:{...member.toObject(),password:undefined}},{status:201})
  } catch(e){ console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}
