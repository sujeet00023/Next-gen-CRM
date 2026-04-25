import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import User from '@/lib/models/User'
import Tenant from '@/lib/models/Tenant'
import { signToken } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const { name, email, password, companyName } = await req.json()
    if (!name||!email||!password||!companyName) return NextResponse.json({error:'All fields required'},{status:400})
    const exists = await User.findOne({email})
    if (exists) return NextResponse.json({error:'Email already registered'},{status:409})
    const slug = companyName.toLowerCase().replace(/[^a-z0-9]/g,'-').slice(0,25)+'-'+Math.random().toString(36).slice(2,6)
    const tenant = await Tenant.create({name:companyName, slug})
    const user = await User.create({name,email,password,tenantId:tenant._id,role:'owner'})
    const token = signToken({userId:user._id.toString(),tenantId:tenant._id.toString(),role:'owner',email})
    await log({tenantId:tenant._id.toString(),userId:user._id.toString(),userName:name,action:'REGISTER',resource:'auth'})
    const res = NextResponse.json({success:true,user:{id:user._id,name,email,role:'owner'},tenant:{id:tenant._id,name:tenant.name,slug:tenant.slug,plan:tenant.plan}})
    res.cookies.set('nxtoken',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:604800,path:'/'})
    return res
  } catch(e) { console.error(e); return NextResponse.json({error:'Server error'},{status:500}) }
}
