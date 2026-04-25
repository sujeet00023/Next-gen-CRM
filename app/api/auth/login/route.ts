import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import Tenant from '@/lib/models/Tenant'
import { signToken } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const { email, password } = await req.json()
    const user = await User.findOne({email,isActive:true}).select('+password')
    if (!user||!(await user.comparePassword(password))) return NextResponse.json({error:'Invalid credentials'},{status:401})
    const tenant = await Tenant.findById(user.tenantId)
    if (!tenant) return NextResponse.json({error:'Org not found'},{status:404})
    user.lastLogin = new Date(); await user.save()
    const token = signToken({userId:user._id.toString(),tenantId:tenant._id.toString(),role:user.role,email})
    await log({tenantId:tenant._id.toString(),userId:user._id.toString(),userName:user.name,action:'LOGIN',resource:'auth'})
    const res = NextResponse.json({success:true,user:{id:user._id,name:user.name,email,role:user.role},tenant:{id:tenant._id,name:tenant.name,slug:tenant.slug,plan:tenant.plan}})
    res.cookies.set('nxtoken',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:604800,path:'/'})
    return res
  } catch(e) { console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}

export async function DELETE() {
  const res = NextResponse.json({success:true})
  res.cookies.delete('nxtoken')
  return res
}
