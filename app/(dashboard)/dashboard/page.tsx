'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, FileText, TrendingUp, AlertCircle, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Stats { totalClients:number; activeClients:number; newClientsThisMonth:number; totalInvoices:number; paidInvoices:number; overdueInvoices:number; revenueThisMonth:number; revenueGrowth:string }
interface RecentInvoice { _id:string; invoiceNumber:string; clientId:{name:string;company?:string}|null; total:number; status:string; createdAt:string }
interface DashData { stats:Stats; recentInvoices:RecentInvoice[]; revenueChart:{month:string;revenue:number}[] }

const Tip = ({ active, payload, label }:{ active?:boolean; payload?:{value:number}[]; label?:string }) => {
  if (!active||!payload?.length) return null
  return (
    <div className="glass rounded-lg px-3 py-2 text-sm" style={{border:'1px solid var(--bord2)'}}>
      <p style={{color:'var(--text2)'}}>{label}</p>
      <p className="font-bold" style={{color:'var(--accent)'}}>₹{payload[0].value.toLocaleString('en-IN')}</p>
    </div>
  )
}

function StatCard({ title, value, sub, icon:Icon, color, trend, trendVal }:{title:string;value:string|number;sub?:string;icon:React.ElementType;color:string;trend?:'up'|'down';trendVal?:string}) {
  return (
    <div className="glass rounded-xl p-5 stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{background:`${color}1a`,border:`1px solid ${color}28`}}>
          <Icon size={17} style={{color}}/>
        </div>
        {trendVal&&<span className="flex items-center gap-0.5 text-xs font-medium" style={{color:trend==='up'?'var(--green)':'var(--red)'}}>
          <ArrowUpRight size={12} style={{transform:trend==='down'?'rotate(90deg)':undefined}}/>{trendVal}
        </span>}
      </div>
      <div className="text-2xl font-bold mb-0.5" style={{color:'var(--text)'}}>{value}</div>
      <div className="text-xs font-medium" style={{color:'var(--text2)'}}>{title}</div>
      {sub&&<div className="text-xs mt-0.5" style={{color:'var(--text3)'}}>{sub}</div>}
    </div>
  )
}

const SC: Record<string,string> = { paid:'#10b981', sent:'#4f6ef7', draft:'#64748b', overdue:'#ef4444', cancelled:'#64748b' }

export default function DashboardPage() {
  const { user, tenant } = useAuth()
  const [data, setData] = useState<DashData|null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    fetch('/api/dashboard').then(r=>r.json()).then(setData).catch(console.error).finally(()=>setLoading(false))
  },[])

  if (loading) return (
    <div className="animate-fadeIn">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[...Array(4)].map((_,i)=><div key={i} className="skeleton h-28 rounded-xl"/>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 skeleton h-72 rounded-xl"/>
        <div className="skeleton h-72 rounded-xl"/>
      </div>
    </div>
  )

  const s = data?.stats
  return (
    <div className="animate-fadeIn">
      <div className="mb-5">
        <h2 className="text-lg font-bold" style={{color:'var(--text)'}}>
          Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-xs mt-0.5" style={{color:'var(--text2)'}}>Here's what's happening at {tenant?.name}.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard title="Revenue (MTD)" value={`₹${(s?.revenueThisMonth||0).toLocaleString('en-IN')}`} sub="This month" icon={TrendingUp} color="#4f6ef7" trend={parseFloat(s?.revenueGrowth||'0')>=0?'up':'down'} trendVal={`${Math.abs(parseFloat(s?.revenueGrowth||'0'))}%`}/>
        <StatCard title="Active Clients" value={s?.activeClients||0} sub={`${s?.newClientsThisMonth||0} new this month`} icon={Users} color="#10b981"/>
        <StatCard title="Paid Invoices" value={s?.paidInvoices||0} sub={`of ${s?.totalInvoices||0} total`} icon={CheckCircle2} color="#10b981"/>
        <StatCard title="Overdue" value={s?.overdueInvoices||0} sub="Needs attention" icon={AlertCircle} color="#ef4444"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-xl p-5">
          <h3 className="font-semibold mb-1" style={{color:'var(--text)'}}>Revenue Overview</h3>
          <p className="text-xs mb-5" style={{color:'var(--text3)'}}>Last 6 months</p>
          {data?.revenueChart?.length ? (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={data.revenueChart} margin={{top:0,right:0,left:-20,bottom:0}}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f6ef7" stopOpacity={0.28}/>
                    <stop offset="95%" stopColor="#4f6ef7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.04)"/>
                <XAxis dataKey="month" tick={{fill:'#4b5675',fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#4b5675',fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v>=1000?`${(v/1000).toFixed(0)}k`:v}`}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="revenue" stroke="#4f6ef7" strokeWidth={2} fill="url(#rg)" dot={{fill:'#4f6ef7',r:3,strokeWidth:0}}/>
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center flex-col gap-2" style={{color:'var(--text3)'}}>
              <TrendingUp size={30} className="opacity-25"/>
              <p className="text-sm">No revenue data yet — mark invoices as paid</p>
            </div>
          )}
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{color:'var(--text)'}}>Recent Invoices</h3>
            <a href="/invoices" className="text-xs" style={{color:'var(--accent)'}}>View all</a>
          </div>
          <div className="flex flex-col gap-2.5">
            {data?.recentInvoices?.length ? data.recentInvoices.map(inv=>(
              <div key={inv._id} className="flex items-center gap-2.5 p-2.5 rounded-lg" style={{background:'var(--surface)'}}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{background:`${SC[inv.status]}1a`}}>
                  <FileText size={12} style={{color:SC[inv.status]}}/>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate" style={{color:'var(--text)'}}>{inv.clientId?.name||'Unknown'}</div>
                  <div className="flex items-center gap-1 text-xs" style={{color:'var(--text3)'}}><Clock size={9}/>{formatDistanceToNow(new Date(inv.createdAt),{addSuffix:true})}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-semibold" style={{color:'var(--text)'}}>₹{inv.total.toLocaleString('en-IN')}</div>
                  <span className={`badge s-${inv.status}`}>{inv.status}</span>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 flex flex-col items-center gap-2" style={{color:'var(--text3)'}}>
                <FileText size={26} className="opacity-25"/>
                <p className="text-xs">No invoices yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
