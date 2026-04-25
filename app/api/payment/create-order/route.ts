import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { PLANS } from '@/lib/plans'

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req)
    if (user.role!=='owner') return NextResponse.json({error:'Forbidden'},{status:403})
    const {plan} = await req.json()
    if (!plan||plan==='free') return NextResponse.json({error:'Invalid plan'},{status:400})
    const planData = PLANS[plan as keyof typeof PLANS]
    if (!planData) return NextResponse.json({error:'Plan not found'},{status:404})
    const Razorpay = (await import('razorpay')).default
    const rzp = new Razorpay({key_id:process.env.RAZORPAY_KEY_ID!,key_secret:process.env.RAZORPAY_KEY_SECRET!})
    const order = await rzp.orders.create({
      amount: planData.price*100, currency:'INR',
      receipt:`rcpt_${user.tenantId}_${Date.now()}`,
      notes:{tenantId:user.tenantId,plan,userId:user.userId},
    })
    return NextResponse.json({orderId:order.id,amount:order.amount,currency:order.currency,plan,planName:planData.name})
  } catch(e){ console.error(e); return NextResponse.json({error:'Failed to create order'},{status:500}) }
}
