import { useEffect, useState } from 'react'
import {
  Activity, Bot, ChevronRight, Command, FileCode2, GitBranch, Globe2, LayoutDashboard,
  Menu, Network, Radar, Search, ShieldCheck, Terminal, X, Zap,
} from 'lucide-react'
import type { PageId } from '../types'

const navGroups = [
  {
    label: 'Observe',
    items: [
      { id: 'dashboard', label: 'Command center', hint: 'overview', icon: LayoutDashboard },
      { id: 'transactions', label: 'Transactions', hint: 'live stream', icon: Activity },
      { id: 'market', label: 'Market signals', hint: 'prices', icon: Globe2 },
    ],
  },
  {
    label: 'Analyze',
    items: [
      { id: 'scanner', label: 'Contract scanner', hint: 'source analysis', icon: FileCode2 },
      { id: 'agents', label: 'AI agents', hint: 'orchestration', icon: Bot },
      { id: 'compliance', label: 'Compliance', hint: 'policy engine', icon: ShieldCheck },
    ],
  },
  {
    label: 'Automate',
    items: [
      { id: 'workflows', label: 'Workflows', hint: 'runbooks', icon: GitBranch },
      { id: 'demo', label: 'Demo lab', hint: 'safe sandbox', icon: Radar },
    ],
  },
] as const

interface ShellProps {
  page: PageId
  onNavigate: (page: PageId) => void
  children: React.ReactNode
  offline: boolean
  healthLabel: string
}

export function Shell({ page, onNavigate, children, offline, healthLabel }: ShellProps) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((value) => !value)
      }
      if (event.key === 'Escape') { setPaletteOpen(false); setMobileOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const closeAndNavigate = (next: PageId) => {
    onNavigate(next)
    setPaletteOpen(false)
    setMobileOpen(false)
  }
  const commands = [
    { id: 'scanner', label: 'Open contract scanner', detail: 'Paste source and run a scan', icon: Search },
    { id: 'transactions', label: 'Watch transactions', detail: 'Stream Aptos activity', icon: Activity },
    { id: 'agents', label: 'Ask an AI agent', detail: 'Run specialized analysis', icon: Bot },
    { id: 'compliance', label: 'Review policies', detail: 'Manage compliance controls', icon: ShieldCheck },
    { id: 'workflows', label: 'Run a workflow', detail: 'Launch an automated runbook', icon: Zap },
  ] as const
  const filtered = commands.filter((command) => `${command.label} ${command.detail}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand" role="button" tabIndex={0} onClick={() => closeAndNavigate('home')} onKeyDown={(event) => event.key === 'Enter' && closeAndNavigate('home')}>
          <div className="brand-mark"><Terminal size={17} /></div>
          <div><strong>chain<span>sentinel</span></strong><small>security observability</small></div>
        </div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={19} /></button>
        <div className="sidebar-section">
          <div className="workspace-switcher"><span className="status-dot" /> <span>workspace / mainnet</span><ChevronRight size={14} /></div>
        </div>
        <nav aria-label="Primary navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-label">{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => closeAndNavigate(item.id)}>
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{item.label}</span>
                    {page === item.id && <i />}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="api-status"><span className={`status-dot ${offline ? 'amber' : ''}`} /><div><strong>{healthLabel}</strong><small>{offline ? 'demo data active' : 'API connected'}</small></div></div>
          <div className="sidebar-footer"><span>v0.1.0</span><span>APTOS TESTNET</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>sentinel</span><ChevronRight size={13} /><strong>{page === 'home' ? 'welcome' : page}</strong></div>
          <div className="topbar-actions">
            <button className="command-trigger" onClick={() => setPaletteOpen(true)}><Command size={14} /><span>Search commands</span><kbd>⌘ K</kbd></button>
            <button className="icon-button" title="Network status" onClick={() => closeAndNavigate('dashboard')}><Network size={17} /></button>
            <div className="avatar">AU</div>
          </div>
        </header>
        <div className="page-scroll">{children}</div>
      </main>

      {paletteOpen && (
        <div className="palette-backdrop" onMouseDown={() => setPaletteOpen(false)}>
          <div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(event) => event.stopPropagation()}>
            <div className="palette-input"><Search size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Jump to a surface or action…" /><kbd>ESC</kbd></div>
            <div className="palette-list">
              {filtered.map((command) => {
                const Icon = command.icon
                return <button key={command.id} onClick={() => closeAndNavigate(command.id)}><span className="palette-icon"><Icon size={16} /></span><span><strong>{command.label}</strong><small>{command.detail}</small></span><ChevronRight size={15} /></button>
              })}
              {!filtered.length && <div className="empty-state compact"><Command size={18} /><span>No commands matched.</span></div>}
            </div>
            <div className="palette-footer"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span><span><kbd>esc</kbd> close</span></div>
          </div>
        </div>
      )}
    </div>
  )
}
