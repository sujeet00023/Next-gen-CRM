'use client'
import { useState, useEffect, useCallback } from 'react'
import { FileText, Plus, X, Trash2, ChevronLeft, ChevronRight, PlusCircle, MinusCircle } from 'lucide-react'
import { format } from 'date-fns'

interface Client { _id:string; name:string; company?:string }
interface Item { description:string; quantity:number; unitPrice:number; total:number }
interface Invoice { _id:string; invoiceNumber:string; status:string; total:number; dueDate:string; createdAt:string; clientId:{name:string;company?:string}|null }

const STATUSES = ['draft','sent','paid','overdue','cancelled']

function CreateModal({ onClose, onSave }:{ onClose():void; onSave():void }) {
  const [clients,setClients]=useState<Client[]>([])
  const [form,setForm]=useState({clientId:'',dueDate:'',taxRate:18,notes:''})
  const [items,setItems]=useState<Item[]>([{description:'',quantity:1,unitPrice:0,total:0}])
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>{ fetch('/api/clients?limit=100').then(r=>r.json()).then(d=>setClients(d.clients||[])) },[])
  const upd=(i:number,k:keyof Item,v:string|number)=>setItems(p=>p.map((it,idx)=>{
    if(idx!==i)return it; const u={...it,[k]:v}; u.total=u.quantity*u.unitPrice; return u
  }))
  const subtotal=items.reduce((s,i)=>s+i.total,0), tax=(subtotal*form.taxRate)/100, total=subtotal+tax
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault()
    if(!form.clientId){setError('Select a client');return}
    setLoading(true);setError('')
    try{
      const r=await fetch('/api/invoices',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,items})})
      if(!r.ok){const d=await r.json();throw new Error(d.error)} onSave()
    }catch(err:unknown){setError(err instanceof Error?err.message:'Failed')}finally{setLoading(false)}
  }
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="glass rounded-2xl w-full max-w-2xl animate-fadeIn max-h-[90vh] flex flex-col" style={{border:'1px solid var(--bord2)', marginTop:'18rem'}}>
        <div className="flex items-center justify-between p-5" style={{borderBottom:'1px solid var(--border)'}}>
          <h2 className="font-bold" style={{color:'var(--text)'}}>New Invoice</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg" style={{color:'var(--text3)',background:'var(--surface)'}}><X size={15}/></button>
        </div>
        <div className="overflow-y-auto flex-1 p-5">
          <form id="inv-form" onSubmit={submit} className="flex flex-col gap-4">
            {error&&<div className="px-3 py-2 rounded-lg text-sm" style={{background:'rgba(239,68,68,.1)',color:'#ef4444'}}>{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Client *</label>
                <select required className="input-base" value={form.clientId} onChange={e=>setForm(f=>({...f,clientId:e.target.value}))}>
                  <option value="">Select…</option>{clients.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Due Date *</label>
                <input required type="date" className="input-base" value={form.dueDate} min={new Date().toISOString().split('T')[0]} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))}/>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium" style={{color:'var(--text2)'}}>Line Items</label>
                <button type="button" onClick={()=>setItems(p=>[...p,{description:'',quantity:1,unitPrice:0,total:0}])} className="flex items-center gap-1 text-xs" style={{color:'var(--accent)'}}><PlusCircle size={12}/>Add</button>
              </div>
              {items.map((item,i)=>(
                <div key={i} className="grid grid-cols-12 gap-2 items-center mb-2">
                  <input className="input-base col-span-5 py-2 text-xs" placeholder="Description" value={item.description} onChange={e=>upd(i,'description',e.target.value)}/>
                  <input type="number" min="1" className="input-base col-span-2 py-2 text-xs" value={item.quantity} onChange={e=>upd(i,'quantity',Number(e.target.value))}/>
                  <input type="number" min="0" className="input-base col-span-3 py-2 text-xs" placeholder="Price" value={item.unitPrice||''} onChange={e=>upd(i,'unitPrice',Number(e.target.value))}/>
                  <span className="col-span-1 text-xs text-right font-medium" style={{color:'var(--text)'}}>₹{item.total}</span>
                  <button type="button" onClick={()=>setItems(p=>p.filter((_,idx)=>idx!==i))} className="col-span-1 flex justify-center" style={{color:items.length===1?'var(--text3)':'#ef4444'}} disabled={items.length===1}><MinusCircle size={14}/></button>
                </div>
              ))}
            </div>
            <div className="ml-auto p-3 rounded-lg w-56" style={{background:'var(--surface)'}}>
              <div className="flex justify-between text-xs mb-1" style={{color:'var(--text2)'}}><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-xs mb-2" style={{color:'var(--text2)'}}><span>GST ({form.taxRate}%)</span><span>₹{tax.toFixed(0)}</span></div>
              <div className="flex justify-between text-sm font-bold pt-2" style={{color:'var(--text)',borderTop:'1px solid var(--border)'}}><span>Total</span><span>₹{total.toFixed(0)}</span></div>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Notes</label>
              <textarea className="input-base resize-none" rows={2} placeholder="Payment terms…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
            </div>
          </form>
        </div>
        <div className="flex gap-2.5 justify-end p-5" style={{borderTop:'1px solid var(--border)'}}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button form="inv-form" type="submit" className="btn-primary" disabled={loading}>{loading?<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>:'Create Invoice'}</button>
        </div>
      </div>
    </div>
  )
}

export default function InvoicesPage() {
  const [invoices,setInvoices]=useState<Invoice[]>([])
  const [total,setTotal]=useState(0)
  const [loading,setLoading]=useState(true)
  const [statusFilter,setStatusFilter]=useState('')
  const [page,setPage]=useState(1)
  const [showCreate,setShowCreate]=useState(false)

  const fetch_=useCallback(async()=>{
    setLoading(true)
    const p=new URLSearchParams({page:String(page),limit:'15'})
    if(statusFilter)p.set('status',statusFilter)
    const r=await fetch(`/api/invoices?${p}`); const d=await r.json()
    setInvoices(d.invoices||[]); setTotal(d.total||0); setLoading(false)
  },[page,statusFilter])

  useEffect(()=>{fetch_()},[fetch_])

  const updateStatus=async(id:string,status:string)=>{
    await fetch(`/api/invoices/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})})
    fetch_()
  }
  const del=async(id:string)=>{
    if(!confirm('Delete invoice?'))return
    await fetch(`/api/invoices/${id}`,{method:'DELETE'}); fetch_()
  }

  const pages=Math.ceil(total/15)
  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <div><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Invoices</h2><p className="text-xs" style={{color:'var(--text3)'}}>{total} total</p></div>
        <button
  onClick={() => setShowCreate(true)}
  className="flex items-center gap-2 px-4 py-2 rounded-xl 
             bg-gradient-to-r from-indigo-500 to-purple-600 
             text-white font-medium shadow-md
             hover:from-indigo-600 hover:to-purple-700 
             hover:shadow-lg hover:scale-[1.03]
             active:scale-[0.98] transition-all duration-200"
>
  <Plus size={16} />
  New Invoice
</button>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {['','draft','sent','paid','overdue','cancelled'].map(s=>(
          <button key={s} onClick={()=>{setStatusFilter(s);setPage(1)}}
            className="badge cursor-pointer transition-all"
            style={{background:statusFilter===s?'var(--accent)':'var(--surface)',color:statusFilter===s?'white':'var(--text2)',border:'1px solid var(--border)'}}>
            {s||'All'}
          </button>
        ))}
      </div>
      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full">
          <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
            {['Invoice#','Client','Amount','Status','Due Date','Actions'].map(h=>(
              <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{color:'var(--text3)'}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {loading?[...Array(5)].map((_,i)=><tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded"/></td></tr>):
            invoices.length===0?<tr><td colSpan={6} className="text-center py-14" style={{color:'var(--text3)'}}><FileText size={32} className="mx-auto mb-2 opacity-25"/><p className="text-sm">No invoices</p></td></tr>:
            invoices.map(inv=>(
              <tr key={inv._id} className="table-row">
                <td className="px-4 py-3 text-sm font-mono font-medium" style={{color:'var(--accent)'}}>{inv.invoiceNumber}</td>
                <td className="px-4 py-3 text-sm" style={{color:'var(--text)'}}>{inv.clientId?.name||<span style={{color:'var(--text3)'}}>Deleted</span>}</td>
                <td className="px-4 py-3 text-sm font-semibold" style={{color:'var(--text)'}}>₹{inv.total.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3">
                  <select value={inv.status} onChange={e=>updateStatus(inv._id,e.target.value)}
                    className={`badge s-${inv.status} cursor-pointer border-0 outline-none`}
                    style={{background:'transparent',fontFamily:'inherit'}}>
                    {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-sm" style={{color:new Date(inv.dueDate)<new Date()&&inv.status!=='paid'?'#ef4444':'var(--text2)'}}>
                  {format(new Date(inv.dueDate),'dd MMM yyyy')}
                </td>
                <td className="px-4 py-3">
                  <button onClick={()=>del(inv._id)} className="p-1.5 rounded-lg" style={{color:'#ef4444',background:'rgba(239,68,68,.08)'}}><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages>1&&(
          <div className="flex items-center justify-between px-4 py-3" style={{borderTop:'1px solid var(--border)'}}>
            <span className="text-xs" style={{color:'var(--text3)'}}>Page {page} of {pages}</span>
            <div className="flex gap-2">
              <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="btn-secondary py-1.5 px-2.5"><ChevronLeft size={13}/></button>
              <button onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page===pages} className="btn-secondary py-1.5 px-2.5"><ChevronRight size={13}/></button>
            </div>
          </div>
        )}
      </div>
      {showCreate&&<CreateModal onClose={()=>setShowCreate(false)} onSave={()=>{setShowCreate(false);fetch_()}}/>}
    </div>
  )
}
