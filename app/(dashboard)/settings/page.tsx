'use client'
import { useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { Save, Building2, User, Bell } from 'lucide-react'

export default function SettingsPage() {
  const { user, tenant } = useAuth()
  const [tab,setTab]=useState<'profile'|'workspace'|'notifications'>('profile')
  const [saved,setSaved]=useState(false)
  const showSaved=()=>{setSaved(true);setTimeout(()=>setSaved(false),2000)}
  const TABS=[{id:'profile',label:'Profile',icon:User},{id:'workspace',label:'Workspace',icon:Building2},{id:'notifications',label:'Notifications',icon:Bell}] as const
  return (
    <div className="animate-fadeIn max-w-2xl">
      <div className="mb-5"><h2 className="text-base font-bold" style={{color:'var(--text)'}}>Settings</h2><p className="text-xs" style={{color:'var(--text3)'}}>Manage your account and workspace</p></div>
      <div className="flex gap-1 mb-5 p-1 rounded-xl w-fit" style={{background:'var(--surface)'}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all"
            style={{background:tab===t.id?'var(--bg2)':'transparent',color:tab===t.id?'var(--text)':'var(--text3)',border:tab===t.id?'1px solid var(--bord2)':'1px solid transparent'}}>
            <t.icon size={13}/>{t.label}
          </button>
        ))}
      </div>
      {tab==='profile'&&(
        <div className="glass rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)',color:'white'}}>{user?.name?.[0]?.toUpperCase()||'U'}</div>
            <div><div className="font-semibold" style={{color:'var(--text)'}}>{user?.name}</div><div className="text-xs" style={{color:'var(--text3)'}}>{user?.email}</div><span className={`badge r-${user?.role} mt-1`}>{user?.role}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Full Name</label><input className="input-base" defaultValue={user?.name}/></div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Email</label><input className="input-base" defaultValue={user?.email} disabled style={{opacity:.6}}/></div>
          </div>
          <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>New Password</label><input type="password" className="input-base" placeholder="Leave blank to keep current"/></div>
          <button className="btn-primary w-fit" onClick={showSaved}>{saved?'✓ Saved!':<><Save size={13}/>Save Changes</>}</button>
        </div>
      )}
      {tab==='workspace'&&(
        <div className="glass rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)'}}><Building2 size={22} color="white"/></div>
            <div><div className="font-semibold" style={{color:'var(--text)'}}>{tenant?.name}</div><div className="text-xs" style={{color:'var(--text3)'}}>slug: {tenant?.slug}</div></div>
          </div>
          <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Company Name</label><input className="input-base" defaultValue={tenant?.name}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Industry</label>
              <select className="input-base"><option>Technology</option><option>Finance</option><option>Healthcare</option><option>E-commerce</option><option>Other</option></select>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{color:'var(--text2)'}}>Website</label><input className="input-base" placeholder="https://…"/></div>
          </div>
          <button className="btn-primary w-fit" onClick={showSaved}>{saved?'✓ Saved!':<><Save size={13}/>Save Changes</>}</button>
        </div>
      )}
      {tab==='notifications'&&(
        <div className="glass rounded-2xl p-6 flex flex-col gap-3">
          {[{l:'Invoice paid',d:'When a client pays an invoice'},{l:'Invoice overdue',d:'When due date passes'},{l:'New team member',d:'When someone joins'},{l:'Plan limit warning',d:'When at 80% of limits'}].map((item,i)=>(
            <div key={i} className="flex items-center justify-between p-3.5 rounded-xl" style={{background:'var(--surface)',border:'1px solid var(--border)'}}>
              <div><div className="text-sm font-medium" style={{color:'var(--text)'}}>{item.l}</div><div className="text-xs" style={{color:'var(--text3)'}}>{item.d}</div></div>
              <div className="w-9 h-5 rounded-full relative cursor-pointer transition-all" style={{background:i<2?'var(--accent)':'var(--sur2)'}} onClick={e=>{const el=e.currentTarget;el.style.background=el.style.background===el.style.background&&el.style.background.includes('79')?'var(--sur2)':'var(--accent)'}}>
                <div className="w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-all" style={{left:i<2?'calc(100% - 1.1rem)':'0.15rem'}}/>
              </div>
            </div>
          ))}
          <button className="btn-primary w-fit" onClick={showSaved}>{saved?'✓ Saved!':<><Save size={13}/>Save Preferences</>}</button>
        </div>
      )}
    </div>
  )
}
