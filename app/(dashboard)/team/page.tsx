'use client'
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { Plus, X, Trash2, Crown, Shield, User, Eye } from 'lucide-react'

interface Member { _id:string; name:string; email:string; role:'owner'|'admin'|'member'|'viewer'; isActive:boolean; createdAt:string }

const ROLES=['admin','member','viewer'] as const
const RoleIcon:Record<string,React.ElementType>={owner:Crown,admin:Shield,member:User,viewer:Eye}

function InviteModal({ onClose, onSave }:{ onClose():void; onSave():void }) {
  const [form,setForm]=useState({name:'',email:'',password:'',role:'member'})
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();setLoading(true);setError('')
    try{
      const r=await fetch('/api/team',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
      if(!r.ok){const d=await r.json();throw new Error(d.error)} onSave()
    }catch(err:unknown){setError(err instanceof Error?err.message:'Failed')}finally{setLoading(false)}
  }
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="glass rounded-2xl w-full max-w-md animate-fadeIn" style={{border:'1px solid var(--bord2)', marginTop:'18rem'}}>
        <div className="flex items-center justify-between p-5" style={{borderBottom:'1px solid var(--border)'}}>
          <h2 className="font-bold" style={{color:'var(--text)'}}>Invite Member</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg" style={{color:'var(--text3)',background:'var(--surface)'}}><X size={15}/></button>
        </div>
        <form onSubmit={submit} className="p-5 flex flex-col gap-3.5">
          {error&&<div className="px-3 py-2 rounded-lg text-sm" style={{background:'rgba(239,68,68,.1)',color:'#ef4444'}}>{error}</div>}
          <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Name</label><input required className="input-base" placeholder="Jane Smith" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
          <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Email</label><input required type="email" className="input-base" placeholder="jane@co.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></div>
          <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Password</label><input required className="input-base" placeholder="Min 8 chars" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/></div>
          <div>
            <label className="block text-xs font-medium mb-2" style={{color:'var(--text2)'}}>Role</label>
            <div className="flex gap-2">
              {ROLES.map(r=>{const I=RoleIcon[r]; return(
                <button type="button" key={r} onClick={()=>setForm(f=>({...f,role:r}))}
                  className="flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-all"
                  style={{background:form.role===r?'rgba(79,110,247,.1)':'var(--surface)',borderColor:form.role===r?'var(--accent)':'var(--border)',color:form.role===r?'var(--accent)':'var(--text2)'}}>
                  <I size={15}/><span className="text-xs capitalize">{r}</span>
                </button>
              )})}
            </div>
          </div>
          <div className="flex gap-2.5 justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:'Invite'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TeamPage() {
  const { user } = useAuth()
  const [members,setMembers]=useState<Member[]>([])
  const [loading,setLoading]=useState(true)
  const [showInvite,setShowInvite]=useState(false)

  const fetch_=useCallback(async()=>{
    setLoading(true)
    const r=await fetch('/api/team'); const d=await r.json()
    setMembers(d.members||[]); setLoading(false)
  },[])
  useEffect(()=>{fetch_()},[fetch_])

  const updateRole=async(id:string,role:string)=>{
    await fetch(`/api/team/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({role})})
    fetch_()
  }
  const remove=async(id:string)=>{
    if(!confirm('Remove member?'))return
    await fetch(`/api/team/${id}`,{method:'DELETE'}); fetch_()
  }

  const canManage=['owner','admin'].includes(user?.role||'')
  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <div><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Team</h2><p className="text-xs" style={{color:'var(--text3)'}}>{members.length} members</p></div>
        {canManage&&<button className="flex items-center gap-2 px-4 py-2 rounded-xl 
             bg-gradient-to-r from-indigo-500 to-purple-600 
             text-white font-medium shadow-md
             hover:from-indigo-600 hover:to-purple-700 
             hover:shadow-lg hover:scale-[1.03]
             active:scale-[0.98] transition-all duration-200" onClick={()=>setShowInvite(true)}><Plus size={15}/>Invite</button>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading?[...Array(3)].map((_,i)=><div key={i} className="skeleton h-36 rounded-xl"/>):
        members.map(m=>{
          const I=RoleIcon[m.role]||User
          const isMe=m._id===user?.id
          return (
            <div key={m._id} className="glass rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)',color:'white'}}>{m.name[0].toUpperCase()}</div>
                  <div>
                    <div className="text-sm font-semibold" style={{color:'var(--text)'}}>{m.name}{isMe&&<span className="badge p-pro ml-1.5">You</span>}</div>
                    <div className="text-xs" style={{color:'var(--text3)'}}>{m.email}</div>
                  </div>
                </div>
                {canManage&&!isMe&&m.role!=='owner'&&(
                  <button onClick={()=>remove(m._id)} className="p-1.5 rounded-lg" style={{color:'#ef4444',background:'rgba(239,68,68,.08)'}}><Trash2 size={12}/></button>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className={`badge r-${m.role} flex items-center gap-1`}><I size={10}/>{m.role}</span>
                {canManage&&!isMe&&m.role!=='owner'&&(
                  <select value={m.role} onChange={e=>updateRole(m._id,e.target.value)} className="text-xs rounded-lg px-2 py-1 outline-none" style={{background:'var(--surface)',color:'var(--text2)',border:'1px solid var(--border)',fontFamily:'inherit'}}>
                    {ROLES.map(r=><option key={r} value={r}>{r}</option>)}
                  </select>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {showInvite&&<InviteModal onClose={()=>setShowInvite(false)} onSave={()=>{setShowInvite(false);fetch_()}}/>}
    </div>
  )
}
