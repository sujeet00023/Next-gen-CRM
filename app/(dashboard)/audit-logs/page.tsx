'use client'
import { useState, useEffect, useCallback } from 'react'
import { Shield, ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'

interface Log { _id:string; userName:string; action:string; resource:string; details?:Record<string,unknown>; createdAt:string }
const COLORS:Record<string,string>={LOGIN:'#10b981',REGISTER:'#4f6ef7',CREATE_CLIENT:'#4f6ef7',UPDATE_CLIENT:'#f59e0b',DELETE_CLIENT:'#ef4444',CREATE_INVOICE:'#4f6ef7',UPDATE_INVOICE:'#f59e0b',DELETE_INVOICE:'#ef4444',INVITE_MEMBER:'#8b5cf6',UPDATE_MEMBER:'#f59e0b',REMOVE_MEMBER:'#ef4444',UPGRADE_PLAN:'#10b981'}

export default function AuditLogsPage() {
  const [logs,setLogs]=useState<Log[]>([])
  const [total,setTotal]=useState(0)
  const [loading,setLoading]=useState(true)
  const [page,setPage]=useState(1)

  const fetch_=useCallback(async()=>{
    setLoading(true)
    const r=await fetch(`/api/audit-logs?page=${page}&limit=25`); const d=await r.json()
    setLogs(d.logs||[]); setTotal(d.total||0); setLoading(false)
  },[page])
  useEffect(()=>{fetch_()},[fetch_])

  const pages=Math.ceil(total/25)
  return (
    <div className="animate-fadeIn">
      <div className="mb-5"><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Audit Logs</h2><p className="text-xs" style={{color:'var(--text3)'}}>Complete activity trail ({total} events)</p></div>
      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full">
          <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
            {['Time','User','Action','Resource','Details'].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{color:'var(--text3)'}}>{h}</th>)}
          </tr></thead>
          <tbody>
            {loading?[...Array(6)].map((_,i)=><tr key={i}><td colSpan={5} className="px-4 py-3"><div className="skeleton h-7 rounded"/></td></tr>):
            logs.length===0?<tr><td colSpan={5} className="text-center py-14" style={{color:'var(--text3)'}}><Shield size={32} className="mx-auto mb-2 opacity-25"/><p className="text-sm">No logs</p></td></tr>:
            logs.map(log=>{
              const c=COLORS[log.action]||'#64748b'
              return(
                <tr key={log._id} className="table-row">
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{color:'var(--text3)'}}>{format(new Date(log.createdAt),'dd MMM, HH:mm')}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{background:'rgba(79,110,247,.15)',color:'var(--accent)'}}>{log.userName[0]?.toUpperCase()}</div><span className="text-xs" style={{color:'var(--text2)'}}>{log.userName}</span></div></td>
                  <td className="px-4 py-3"><span className="badge text-xs" style={{background:`${c}18`,color:c}}>{log.action.replace(/_/g,' ')}</span></td>
                  <td className="px-4 py-3 text-xs capitalize" style={{color:'var(--text2)'}}>{log.resource}</td>
                  <td className="px-4 py-3 text-xs max-w-xs truncate" style={{color:'var(--text3)'}}>{log.details?Object.entries(log.details).map(([k,v])=>`${k}: ${v}`).join(', '):'—'}</td>
                </tr>
              )
            })}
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
    </div>
  )
}
