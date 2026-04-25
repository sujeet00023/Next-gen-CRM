'use client'
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

interface User { id:string; name:string; email:string; role:'owner'|'admin'|'member'|'viewer' }
interface Tenant { id:string; name:string; slug:string; plan:'free'|'pro'|'enterprise' }
interface AuthCtx {
  user:User|null; tenant:Tenant|null; loading:boolean
  login(email:string,password:string):Promise<void>
  register(d:{name:string;email:string;password:string;companyName:string}):Promise<void>
  logout():Promise<void>
  refreshUser():Promise<void>
}

const Ctx = createContext<AuthCtx|null>(null)

export function AuthProvider({ children }:{ children:ReactNode }) {
  const [user,setUser]=useState<User|null>(null)
  const [tenant,setTenant]=useState<Tenant|null>(null)
  const [loading,setLoading]=useState(true)
  const router=useRouter()

  const refreshUser = useCallback(async () => {
    try {
      const r = await fetch('/api/auth/me')
      if (r.ok) { const d=await r.json(); setUser(d.user); setTenant(d.tenant) }
      else { setUser(null); setTenant(null) }
    } catch { setUser(null); setTenant(null) }
  },[])

  useEffect(() => { refreshUser().finally(()=>setLoading(false)) },[refreshUser])

  const login = async (email:string,password:string) => {
    const r = await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})})
    if (!r.ok) { const d=await r.json(); throw new Error(d.error||'Login failed') }
    const d=await r.json(); setUser(d.user); setTenant(d.tenant); router.push('/dashboard')
  }

  const register = async (data:{name:string;email:string;password:string;companyName:string}) => {
    const r = await fetch('/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    if (!r.ok) { const d=await r.json(); throw new Error(d.error||'Registration failed') }
    const d=await r.json(); setUser(d.user); setTenant(d.tenant); router.push('/dashboard')
  }

  const logout = async () => {
    await fetch('/api/auth/login',{method:'DELETE'})
    setUser(null); setTenant(null); router.push('/login')
  }

  return <Ctx.Provider value={{user,tenant,loading,login,register,logout,refreshUser}}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth must be inside AuthProvider')
  return c
}
