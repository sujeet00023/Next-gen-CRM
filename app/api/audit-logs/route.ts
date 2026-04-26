export const dynamic = "force-dynamic";


import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import AuditLog from '@/lib/models/AuditLog'
import { requireAuth } from '@/lib/auth'
import mongoose from 'mongoose'

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req)
    if (!['owner','admin'].includes(user.role)) return NextResponse.json({error:'Forbidden'},{status:403})
    await dbConnect()
    const {searchParams:sp} = new URL(req.url)
    const page=parseInt(sp.get('page')||'1'), limit=parseInt(sp.get('limit')||'25')
    const tid = new mongoose.Types.ObjectId(user.tenantId)
    const [logs,total] = await Promise.all([
      AuditLog.find({tenantId:tid}).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),
      AuditLog.countDocuments({tenantId:tid}),
    ])
    return NextResponse.json({logs,total,page,totalPages:Math.ceil(total/limit)})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}
