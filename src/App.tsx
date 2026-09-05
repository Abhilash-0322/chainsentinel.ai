import { useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { Dashboard } from './pages/Dashboard'
import { Scanner } from './pages/Scanner'
import { Transactions } from './pages/Transactions'
import { Agents } from './pages/Agents'
import { Workflows } from './pages/Workflows'
import { Compliance } from './pages/Compliance'
import { Market } from './pages/Market'
import { Demo } from './pages/Demo'
import { Home } from './pages/Home'
import type { PageId } from './types'

function pageFromPath(): PageId {
  const path = window.location.pathname.replace('/', '') as PageId
  return ['home', 'dashboard', 'scanner', 'transactions', 'agents', 'workflows', 'compliance', 'market', 'demo'].includes(path) ? path : 'home'
}

export default function App() {
  const [page, setPage] = useState<PageId>(pageFromPath)
  const [offline, setOffline] = useState(false)
  const [firstVisit, setFirstVisit] = useState(true)
  useEffect(() => {
    const onPopState = () => setPage(pageFromPath())
    window.addEventListener('popstate', onPopState)
    const timer = window.setTimeout(() => setFirstVisit(false), 1100)
    return () => { window.removeEventListener('popstate', onPopState); window.clearTimeout(timer) }
  }, [])
  const navigate = (next: PageId) => {
    setPage(next)
    window.history.pushState({}, '', next === 'home' ? '/' : `/${next}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const content = (() => {
    switch (page) {
      case 'home': return <Home onNavigate={navigate} />
      case 'dashboard': return <Dashboard onNavigate={navigate} onOffline={setOffline} />
      case 'scanner': return <Scanner onOffline={setOffline} />
      case 'transactions': return <Transactions onOffline={setOffline} />
      case 'agents': return <Agents onOffline={setOffline} />
      case 'workflows': return <Workflows onOffline={setOffline} />
      case 'compliance': return <Compliance onOffline={setOffline} />
      case 'market': return <Market onOffline={setOffline} />
      case 'demo': return <Demo onNavigate={(next) => navigate(next)} onOffline={setOffline} />
    }
  })()
  return <>{firstVisit && <div className="boot-screen"><div className="boot-mark">CS</div><div className="boot-bar"><i /></div><span>initializing sentinel / secure workspace</span></div>}<Shell page={page} onNavigate={navigate} offline={offline} healthLabel={offline ? 'Demo mode' : 'Live node'}>{content}</Shell></>
}
