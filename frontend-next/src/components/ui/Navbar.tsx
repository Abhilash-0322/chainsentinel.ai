'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Bot,
  ChartCandlestick,
  ChevronRight,
  Command,
  Github,
  LayoutDashboard,
  Menu,
  ScanLine,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import './Navbar.css';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => path === '/' ? pathname === '/' : pathname.startsWith(path);
  const navLinks = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/scanner', label: 'Scanner', icon: ScanLine },
    { href: '/agents', label: 'AI agents', icon: Bot },
    { href: '/workflows', label: 'Workflows', icon: Workflow },
    { href: '/trading', label: 'Markets', icon: ChartCandlestick },
  ];

  return (
    <nav className={`unified-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link href="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <span className="logo-icon"><ShieldCheck size={19} strokeWidth={2.5} /></span>
          <span className="logo-lockup">
            <span className="logo-text">ChainSentinel</span>
            <span className="logo-caption">security operations</span>
          </span>
        </Link>

        <div className="navbar-links">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className={`nav-link ${isActive(link.href) ? 'active' : ''}`}>
                <Icon size={15} strokeWidth={2} /><span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="navbar-actions">
          <span className="nav-network"><Activity size={13} /><span>APTOS TESTNET</span></span>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="nav-github" aria-label="Open GitHub">
            <Github size={17} />
          </a>
          <Link href="/scanner" className="nav-cta"><ScanLine size={15} /> Run a scan <ChevronRight size={14} /></Link>
        </div>

        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header"><span>Navigation</span><span className="mobile-menu-command"><Command size={12} /> CMD K</span></div>
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className={`mobile-link ${isActive(link.href) ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
              <Icon size={17} /><span>{link.label}</span><ChevronRight size={15} />
            </Link>
          );
        })}
        <Link href="/scanner" className="mobile-cta" onClick={() => setMobileMenuOpen(false)}><ScanLine size={16} /> Run a security scan</Link>
      </div>
    </nav>
  );
}

export default Navbar;
