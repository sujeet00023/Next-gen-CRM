'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const [form,setForm] = useState({email:'',password:''})
  const [showPw,setShowPw] = useState(false)
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try { await login(form.email,form.password) }
    catch(err:unknown){ setError(err instanceof Error?err.message:'Login failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="w-full max-w-md animate-fadeIn">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)'}}>
          <Zap size={20} fill="white" color="white"/>
        </div>
        <span className="text-xl font-bold gradient-text">NexCRM</span>
      </div>
      <div className="glass rounded-2xl p-8">
        <h1 className="text-2xl font-bold mb-1" style={{color:'var(--text)'}}>Welcome back</h1>
        <p className="text-sm mb-6" style={{color:'var(--text2)'}}>Sign in to your workspace</p>
        {error&&<div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{background:'rgba(239,68,68,.1)',color:'#ef4444',border:'1px solid rgba(239,68,68,.2)'}}>{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Email</label>
            <input type="email" required className="input-base" placeholder="you@company.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Password</label>
            <div className="relative">
              <input type={showPw?'text':'password'} required className="input-base pr-10" placeholder="••••••••" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
              <button type="button" onClick={()=>setShowPw(s=>!s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{color:'var(--text3)'}}>
                {showPw?<EyeOff size={15}/>:<Eye size={15}/>}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
            {loading?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:<>Sign in <ArrowRight size={15}/></>}
          </button>
        </form>
        <div className="mt-4 p-3 rounded-lg" style={{background:'rgba(79,110,247,.08)',border:'1px solid rgba(79,110,247,.15)'}}>
          <p className="text-xs font-medium mb-0.5" style={{color:'var(--accent)'}}>Demo</p>
          <p className="text-xs" style={{color:'var(--text2)'}}>Register a new account to explore all features</p>
        </div>
        <p className="text-sm text-center mt-5" style={{color:'var(--text2)'}}>
          No account?{' '}<Link href="/register" className="font-medium" style={{color:'var(--accent)'}}>Start free</Link>
        </p>
      </div>
    </div>
  )
}
