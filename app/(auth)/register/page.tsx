'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'

export default function RegisterPage() {
  const { register } = useAuth()
  const [form,setForm] = useState({name:'',email:'',password:'',companyName:''})
  const [showPw,setShowPw] = useState(false)
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault()
    if (form.password.length<8){setError('Password min 8 chars');return}
    setLoading(true); setError('')
    try { await register(form) }
    catch(err:unknown){ setError(err instanceof Error?err.message:'Registration failed') }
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
        <h1 className="text-2xl font-bold mb-1" style={{color:'var(--text)'}}>Create workspace</h1>
        <p className="text-sm mb-6" style={{color:'var(--text2)'}}>Free forever — no credit card required</p>
        {error&&<div className="mb-4 px-4 py-3 rounded-lg text-sm" style={{background:'rgba(239,68,68,.1)',color:'#ef4444',border:'1px solid rgba(239,68,68,.2)'}}>{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Full Name</label>
              <input required className="input-base" placeholder="John Doe" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Company</label>
              <input required className="input-base" placeholder="Acme Inc" value={form.companyName} onChange={e=>setForm(f=>({...f,companyName:e.target.value}))}/>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Work Email</label>
            <input type="email" required className="input-base" placeholder="you@company.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{color:'var(--text2)'}}>Password</label>
            <div className="relative">
              <input type={showPw?'text':'password'} required className="input-base pr-10" placeholder="Min 8 characters" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
              <button type="button" onClick={()=>setShowPw(s=>!s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{color:'var(--text3)'}}>
                {showPw?<EyeOff size={15}/>:<Eye size={15}/>}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
            {loading?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:<>Create workspace <ArrowRight size={15}/></>}
          </button>
        </form>
        <p className="text-sm text-center mt-5" style={{color:'var(--text2)'}}>
          Already have an account?{' '}<Link href="/login" className="font-medium" style={{color:'var(--accent)'}}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
