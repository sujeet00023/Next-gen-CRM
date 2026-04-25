import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/lib/models/Tenant'
import { requireAuth } from '@/lib/auth'
import { log } from '@/lib/audit'

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req)
    const {razorpay_order_id,razorpay_payment_id,razorpay_signature,plan} = await req.json()
    const expected = crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET!).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex')
    if (expected!==razorpay_signature) return NextResponse.json({error:'Invalid signature'},{status:400})
    await dbConnect()
    const exp = new Date(); exp.setMonth(exp.getMonth()+1)
    await Tenant.findByIdAndUpdate(user.tenantId,{plan,planExpiresAt:exp})
    await log({tenantId:user.tenantId,userId:user.userId,userName:user.email,action:'UPGRADE_PLAN',resource:'subscription',details:{plan,paymentId:razorpay_payment_id}})
    return NextResponse.json({success:true,plan})
  } catch(e){ console.error(e); return NextResponse.json({error:'Verification failed'},{status:500}) }
}
