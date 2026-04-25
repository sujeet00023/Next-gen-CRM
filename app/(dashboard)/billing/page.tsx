'use client'
import { useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { Check, Zap, Crown, Building2, ArrowRight, AlertCircle } from 'lucide-react'

declare global { interface Window { Razorpay: new(o:Record<string,unknown>)=>{open():void} } }

const PLANS = {
  free:       { name:'Free',       price:0,    maxClients:10,       maxInvoices:20,       maxMembers:2,  features:['10 Clients','20 Invoices/mo','2 Members','Basic reports'] },
  pro:        { name:'Pro',        price:999,  maxClients:500,      maxInvoices:1000,     maxMembers:10, features:['500 Clients','1000 Invoices/mo','10 Members','Analytics','Audit logs'] },
  enterprise: { name:'Enterprise', price:4999, maxClients:99999,    maxInvoices:99999,    maxMembers:99999, features:['Unlimited Clients','Unlimited Invoices','Unlimited Members','Priority support','SLA'] },
}
const ICONS={free:Zap,pro:Crown,enterprise:Building2}

export default function BillingPage() {
  const { user, tenant, refreshUser } = useAuth()
  const [loading,setLoading]=useState<string|null>(null)
  const [msg,setMsg]=useState<{type:'success'|'error';text:string}|null>(null)

  const upgrade=async(plan:'pro'|'enterprise')=>{
    setLoading(plan); setMsg(null)
    try {
      const r=await fetch('/api/payment/create-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plan})})
      if(!r.ok){const d=await r.json();throw new Error(d.error)}
      const order=await r.json()
      if(!window.Razorpay){
        await new Promise<void>((res,rej)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=()=>res();s.onerror=()=>rej(new Error('Failed to load Razorpay'));document.head.appendChild(s)})
      }
      const rzp=new window.Razorpay({
        key:process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,amount:order.amount,currency:order.currency,
        name:'NexCRM',description:`${order.planName} Plan`,order_id:order.orderId,
        prefill:{name:user?.name,email:user?.email},theme:{color:'#4f6ef7'},
        handler:async(resp:{razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string})=>{
          const v=await fetch('/api/payment/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...resp,plan})})
          if(v.ok){setMsg({type:'success',text:`Upgraded to ${order.planName}!`});await refreshUser()}
          else setMsg({type:'error',text:'Verification failed'})
          setLoading(null)
        },
        modal:{ondismiss:()=>setLoading(null)}
      })
      rzp.open()
    }catch(err:unknown){setMsg({type:'error',text:err instanceof Error?err.message:'Payment failed'});setLoading(null)}
  }

  return (
    <div className="animate-fadeIn max-w-4xl">
      <div className="mb-6"><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Billing & Plans</h2>
        <p className="text-xs mt-0.5" style={{color:'var(--text2)'}}>Current: <span className={`badge p-${tenant?.plan} ml-1`}>{tenant?.plan}</span></p>
      </div>
      {msg&&<div className="mb-5 px-4 py-3 rounded-xl flex items-center gap-2 text-sm" style={{background:msg.type==='success'?'rgba(16,185,129,.1)':'rgba(239,68,68,.1)',color:msg.type==='success'?'#10b981':'#ef4444',border:`1px solid ${msg.type==='success'?'rgba(16,185,129,.2)':'rgba(239,68,68,.2)'}`}}>{msg.type==='success'?<Check size={15}/>:<AlertCircle size={15}/>}{msg.text}</div>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(Object.entries(PLANS) as [string,typeof PLANS[keyof typeof PLANS]][]).map(([key,plan])=>{
          const I=ICONS[key as keyof typeof ICONS]
          const isCurrent=tenant?.plan===key
          const isPro=key==='pro'
          return (
            <div key={key} className="glass rounded-2xl overflow-hidden" style={{border:isPro?'1px solid rgba(79,110,247,.4)':'1px solid var(--border)',position:'relative'}}>
              {isPro&&<div className="absolute top-3 right-3 badge text-xs" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)',color:'white'}}>Popular</div>}
              <div className="p-5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{background:key==='free'?'var(--surface)':key==='pro'?'linear-gradient(135deg,#4f6ef7,#7c3aed)':'linear-gradient(135deg,#f59e0b,#ef4444)'}}>
                  <I size={18} color="white"/>
                </div>
                <h3 className="text-base font-bold mb-0.5" style={{color:'var(--text)'}}>{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-2xl font-bold" style={{color:'var(--text)'}}>{plan.price===0?'Free':`₹${plan.price}`}</span>
                  {plan.price>0&&<span className="text-xs" style={{color:'var(--text3)'}}>/month</span>}
                </div>
                <ul className="flex flex-col gap-2 mb-5">
                  {plan.features.map(f=><li key={f} className="flex items-center gap-2 text-xs" style={{color:'var(--text2)'}}><Check size={12} style={{color:'#10b981',flexShrink:0}}/>{f}</li>)}
                </ul>
                {isCurrent?<button className="btn-secondary w-full" disabled><Check size={13}/>Current Plan</button>:
                key==='free'?<button className="btn-secondary w-full" disabled>Downgrade</button>:
                user?.role!=='owner'?<p className="text-xs text-center" style={{color:'var(--text3)'}}>Only owners can upgrade</p>:
                <button className="btn-primary w-full" onClick={()=>upgrade(key as 'pro'|'enterprise')} disabled={loading===key}>
                  {loading===key?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:<>Upgrade <ArrowRight size={13}/></>}
                </button>}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-5 p-4 rounded-xl flex items-start gap-2 text-xs" style={{background:'rgba(79,110,247,.06)',border:'1px solid rgba(79,110,247,.12)',color:'var(--text2)'}}>
        <AlertCircle size={14} style={{color:'var(--accent)',flexShrink:0,marginTop:1}}/>
        Payments via Razorpay. Prices in INR incl. GST. Monthly subscription, cancel anytime.
      </div>
    </div>
  )
}
