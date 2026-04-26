'use client'
import { useState, useEffect, useCallback } from 'react'
import { Users, Plus, Search, Mail, Phone, Building2, Pencil, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'

interface Client { _id:string; name:string; email:string; phone?:string; company?:string; city?:string; status:'active'|'inactive'|'lead'; totalRevenue:number; createdAt:string }

function Modal({ client, onClose, onSave }:{ client?:Client|null; onClose():void; onSave():void }) {
  const [form,setForm] = useState({name:client?.name||'',email:client?.email||'',phone:client?.phone||'',company:client?.company||'',city:client?.city||'',status:(client?.status||'lead') as string})
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')
  const f = (k:string) => (e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>) => setForm(p=>({...p,[k]:e.target.value}))
  const submit = async (e:React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const r = await fetch(client?`/api/clients/${client._id}`:'/api/clients',{method:client?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
      if (!r.ok){const d=await r.json();throw new Error(d.error)} onSave()
    } catch(err:unknown){setError(err instanceof Error?err.message:'Failed')} finally{setLoading(false)}
  }
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="glass rounded-2xl w-full max-w-lg animate-fadeIn" style={{border:'1px solid var(--bord2)'}}>
        <div className="flex items-center justify-between p-5" style={{borderBottom:'1px solid var(--border)'}}>
          <h2 className="font-bold" style={{color:'var(--text)'}}>{client?'Edit Client':'Add Client'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg" style={{color:'var(--text3)',background:'var(--surface)'}}><X size={15}/></button>
        </div>
        <form onSubmit={submit} className="p-5 flex flex-col gap-3.5">
          {error&&<div className="px-3 py-2 rounded-lg text-sm" style={{background:'rgba(239,68,68,.1)',color:'#ef4444'}}>{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Name *</label><input required className="input-base" placeholder="John Doe" value={form.name} onChange={f('name')}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Email *</label><input required type="email" className="input-base" placeholder="john@co.com" value={form.email} onChange={f('email')}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Phone</label><input className="input-base" placeholder="+91 98765 43210" value={form.phone} onChange={f('phone')}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Company</label><input className="input-base" placeholder="Acme Corp" value={form.company} onChange={f('company')}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>City</label><input className="input-base" placeholder="Mumbai" value={form.city} onChange={f('city')}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Status</label>
              <select className="input-base" value={form.status} onChange={f('status')}>
                <option value="lead">Lead</option><option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2.5 justify-end mt-1">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:client?'Save':'Add Client'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ClientsPage() {
  const [clients,setClients]=useState<Client[]>([])
  const [total,setTotal]=useState(0)
  const [loading,setLoading]=useState(true)
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('')
  const [page,setPage]=useState(1)
  const [modal,setModal]=useState<{open:boolean;client:Client|null}>({open:false,client:null})

  const fetch_ = useCallback(async()=>{
    setLoading(true)
    const p=new URLSearchParams({page:String(page),limit:'15'})
    if(search)p.set('search',search); if(status)p.set('status',status)
    const r=await fetch(`/api/clients?${p}`); const d=await r.json()
    setClients(d.clients||[]); setTotal(d.total||0); setLoading(false)
  },[page,search,status])

  useEffect(()=>{fetch_()},[fetch_])

  const del = async (id:string) => {
    if(!confirm('Delete this client?'))return
    await fetch(`/api/clients/${id}`,{method:'DELETE'}); fetch_()
  }

  const pages = Math.ceil(total/15)
  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <div><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Clients</h2><p className="text-xs" style={{color:'var(--text3)'}}>{total} total</p></div>
              <button
          onClick={() => setModal({open:true,client:null})}
          className="flex items-center gap-2 px-4 py-2 rounded-xl 
                     bg-gradient-to-r from-indigo-500 to-purple-600 
                     text-white font-medium shadow-md
                     hover:from-indigo-600 hover:to-purple-700 
                     hover:shadow-lg hover:scale-[1.03]
                     active:scale-[0.98] transition-all duration-200"
        >
          <Plus size={16} />
          Add Client
        </button>
      </div>
      <div className="flex gap-2.5 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-44">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color:'var(--text3)'}}/>
          <input className="input-base pl-8" placeholder="Search…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/>
        </div>
        <select className="input-base w-auto" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>
          <option value="">All Status</option><option value="active">Active</option><option value="lead">Lead</option><option value="inactive">Inactive</option>
        </select>
      </div>
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Client','Contact','Company','Status','Revenue','Actions'].map(h=>(
                <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{color:'var(--text3)'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {loading?[...Array(5)].map((_,i)=><tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded"/></td></tr>):
              clients.length===0?<tr><td colSpan={6} className="text-center py-14" style={{color:'var(--text3)'}}><Users size={32} className="mx-auto mb-2 opacity-25"/><p className="text-sm">No clients found</p></td></tr>:
              clients.map(c=>(
                <tr key={c._id} className="table-row">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{background:'rgba(79,110,247,.15)',color:'var(--accent)'}}>{c.name[0].toUpperCase()}</div>
                      <span className="text-sm font-medium" style={{color:'var(--text)'}}>{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-1 text-xs" style={{color:'var(--text2)'}}><Mail size={10}/>{c.email}</span>
                      {c.phone&&<span className="flex items-center gap-1 text-xs" style={{color:'var(--text3)'}}><Phone size={10}/>{c.phone}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {c.company&&<span className="flex items-center gap-1 text-xs" style={{color:'var(--text2)'}}><Building2 size={10}/>{c.company}</span>}
                    {c.city&&<span className="text-xs" style={{color:'var(--text3)'}}>{c.city}</span>}
                  </td>
                  <td className="px-4 py-3"><span className={`badge s-${c.status}`}>{c.status}</span></td>
                  <td className="px-4 py-3 text-sm font-medium" style={{color:'var(--text)'}}>₹{c.totalRevenue.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={()=>setModal({open:true,client:c})} className="p-1.5 rounded-lg" style={{color:'var(--text3)',background:'var(--surface)'}}><Pencil size={12}/></button>
                      <button onClick={()=>del(c._id)} className="p-1.5 rounded-lg" style={{color:'#ef4444',background:'rgba(239,68,68,.08)'}}><Trash2 size={12}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages>1&&(
          <div className="flex items-center justify-between px-4 py-3" style={{borderTop:'1px solid var(--border)'}}>
            <span className="text-xs" style={{color:'var(--text3)'}}>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="btn-secondary py-1.5 px-2.5 text-xs"><ChevronLeft size={13}/></button>
              <button onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page===pages} className="btn-secondary py-1.5 px-2.5 text-xs"><ChevronRight size={13}/></button>
            </div>
          </div>
        )}
      </div>
      {modal.open&&<Modal client={modal.client} onClose={()=>setModal({open:false,client:null})} onSave={()=>{setModal({open:false,client:null});fetch_()}}/>}
    </div>
  )
}
