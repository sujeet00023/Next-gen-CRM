import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Client from '@/lib/models/Client'
import Tenant from '@/lib/models/Tenant'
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
    const search=sp.get('search')||'', status=sp.get('status')||''
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const q: Record<string,unknown> = {tenantId:tid}
    if (status) q.status=status
    if (search) q.$or=[{name:{$regex:search,$options:'i'}},{email:{$regex:search,$options:'i'}},{company:{$regex:search,$options:'i'}}]
    const [clients,total] = await Promise.all([
      Client.find(q).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),
      Client.countDocuments(q),
    ])
    return NextResponse.json({clients,total,page,totalPages:Math.ceil(total/limit)})
  } catch(e){ console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req)
    if (user.role==='viewer') return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const tenant = await Tenant.findById(user.tenantId)
    const plan = PLANS[tenant?.plan as keyof typeof PLANS]||PLANS.free
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const count = await Client.countDocuments({tenantId:tid})
    if (count>=plan.maxClients) return NextResponse.json({error:`Client limit (${plan.maxClients}) reached. Upgrade plan.`},{status:403})
    const body = await req.json()
    const client = await Client.create({...body,tenantId:user.tenantId,createdBy:user.userId})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'CREATE_CLIENT',resource:'client',resourceId:client._id.toString(),details:{name:client.name}})
    return NextResponse.json({client},{status:201})
  } catch(e){ console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}
