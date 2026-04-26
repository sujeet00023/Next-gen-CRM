'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { AuthProvider, useAuth } from '@/components/AuthProvider'
import { LayoutDashboard, Users, FileText, UserCog, Shield, Settings, CreditCard, Zap, LogOut, ChevronRight, Bell } from 'lucide-react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/components/Themeprovider'
const NAV = [
  { href:'/dashboard', label:'Dashboard', icon:LayoutDashboard },
  { href:'/clients',   label:'Clients',   icon:Users },
  { href:'/invoices',  label:'Invoices',  icon:FileText },
  { href:'/team',      label:'Team',      icon:UserCog },
  { href:'/audit-logs',label:'Audit Logs',icon:Shield, roles:['owner','admin'] },
  { href:'/billing',   label:'Billing',   icon:CreditCard, roles:['owner'] },
  { href:'/settings',  label:'Settings',  icon:Settings },
]
const TITLES: Record<string,string> = {
  '/dashboard':'Dashboard','/clients':'Clients','/invoices':'Invoices',
  '/team':'Team','/audit-logs':'Audit Logs','/billing':'Billing & Plans','/settings':'Settings',
}

function Sidebar() {
  const { user, tenant, logout } = useAuth()
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 h-full w-56 flex flex-col z-40" style={{background:'var(--bg2)',borderRight:'1px solid var(--border)'}}>
      <div className="flex items-center gap-2.5 px-4 py-4" style={{borderBottom:'1px solid var(--border)'}}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)'}}>
          <Zap size={15} fill="white" color="white"/>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold" style={{color:'var(--text)'}}>NexCRM</div>
          <div className="text-xs truncate" style={{color:'var(--text3)'}}>{tenant?.name||'...'}</div>
        </div>
        <span className={`badge p-${tenant?.plan}`}>{tenant?.plan}</span>
      </div>
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto flex flex-col gap-0.5">
        {NAV.map(item=>{
          if (item.roles&&user&&!item.roles.includes(user.role)) return null
          const active = pathname===item.href
          return (
            <Link key={item.href} href={item.href} className={`nav-item ${active?'active':''}`}>
              <item.icon size={15}/>
              <span>{item.label}</span>
              {active&&<ChevronRight size={13} className="ml-auto"/>}
            </Link>
          )
        })}
      </nav>
      <div className="p-2.5" style={{borderTop:'1px solid var(--border)'}}>
        <div className="flex items-center gap-2.5 p-2 rounded-lg" style={{background:'var(--surface)'}}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)',color:'white'}}>
            {user?.name?.[0]?.toUpperCase()||'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium truncate" style={{color:'var(--text)'}}>{user?.name}</div>
            <span className={`badge r-${user?.role}`}>{user?.role}</span>
          </div>
          <button onClick={logout} className="p-1 rounded hover:bg-red-500/10" style={{color:'var(--text3)'}} title="Logout">
            <LogOut size={13}/>
          </button>
        </div>
      </div>
    </aside>
  )
}

function Inner({ children }:{ children:React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const { theme, toggle } = useTheme()

  useEffect(()=>{ if (!loading&&!user) router.push('/login') },[user,loading,router])
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#4f6ef7,#7c3aed)'}}>
          <Zap size={20} fill="white" color="white"/>
        </div>
        <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{borderColor:'var(--accent)',borderTopColor:'transparent'}}/>
      </div>
    </div>
  )
  if (!user) return null
  return (
    <div className="flex min-h-screen">
      <Sidebar/>
      <div className="flex-1 ml-56 flex flex-col min-h-screen">
        <header className="h-13 flex items-center justify-between px-6 py-3.5" style={{borderBottom:'1px solid var(--border)',background:'rgba(7,9,15,.8)',backdropFilter:'blur(10px)',position:'sticky',top:0,zIndex:30}}>
          <h1 className="text-sm font-semibold" style={{color:'var(--text)'}}>{TITLES[pathname]||'NexCRM'}</h1>
          <div className="flex items-center gap-3">
             <button
      onClick={toggle}
      className="p-1.5 rounded-lg glass"
      style={{ color: 'var(--text2)' }}
      title="Toggle theme"
    >
      {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
    </button>
            <button className="p-1.5 rounded-lg glass" style={{color:'var(--text2)'}}><Bell size={15}/></button>
            <span className="text-xs" style={{color:'var(--text3)'}}>{new Date().toLocaleDateString('en-IN',{weekday:'short',month:'short',day:'numeric'})}</span>
          </div>
        </header>

        
        <main className="flex-1 p-5 overflow-auto">{children}</main>
      </div>
    </div>
  )
}

export default function DashLayout({ children }:{ children:React.ReactNode }) {
  return <AuthProvider><Inner>{children}</Inner></AuthProvider>
}
