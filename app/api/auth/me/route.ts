import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import Tenant from '@/lib/models/Tenant'
import { getAuth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const p = getAuth(req)
    if (!p) return NextResponse.json({error:'Unauthorized'},{status:401})
    await dbConnect()
    const [user,tenant] = await Promise.all([User.findById(p.userId).select('-password'),Tenant.findById(p.tenantId)])
    if (!user||!tenant) return NextResponse.json({error:'Not found'},{status:404})
    return NextResponse.json({user,tenant})
  } catch { return NextResponse.json({error:'Server error'},{status:500}) }
}
