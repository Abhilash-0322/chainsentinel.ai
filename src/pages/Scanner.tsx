import { Check, Clipboard, Download, FileCode2, Play, RotateCcw, Upload, WandSparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getDemoContracts, scanCode } from '../api'
import { mockContracts, sampleCode } from '../mock'
import type { DemoContract, Finding, Language, ScanResult } from '../types'
import { Button, FindingRow, LoadingState, PageHeader, RiskRing, SeverityBadge, StatusBadge } from '../components/UI'

export function Scanner({ onOffline }: { onOffline: (offline: boolean) => void }) {
  const [language, setLanguage] = useState<Language>('move')
  const [code, setCode] = useState(sampleCode('move'))
  const [result, setResult] = useState<ScanResult | null>(null)
  const [contracts, setContracts] = useState<DemoContract[]>(mockContracts)
  const [isScanning, setIsScanning] = useState(false)
  const [expanded, setExpanded] = useState<number | null>(0)
  const [copied, setCopied] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { void getDemoContracts().then((response) => { setContracts(response.data); onOffline(response.offline) }) }, [onOffline])
  const lines = useMemo(() => code.split('\n'), [code])
  const runScan = async () => {
    if (!code.trim()) return
    setIsScanning(true)
    const response = await scanCode(code, language)
    setResult(response.data)
    setExpanded(response.data.vulnerabilities.length ? 0 : null)
    onOffline(response.offline)
    setIsScanning(false)
  }
  const selectLanguage = (next: Language) => { setLanguage(next); setCode(sampleCode(next)); setResult(null) }
  const loadDemo = (name: string) => {
    const target = contracts.find((item) => item.name === name)
    if (target) { setLanguage('move'); setCode(sampleCode('move')); setResult(null) }
  }
  const onFile = async (file?: File) => { if (!file) return; const text = await file.text(); setCode(text); setResult(null) }
  const copyCode = async () => { await navigator.clipboard?.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1600) }
  return <div className="page-container scanner-page">
    <PageHeader eyebrow="Analyze / contract scanner" title="Find the sharp edges." description="Paste source or load a sample. Sentinel checks language-specific patterns, then gives every finding a location, confidence, and next move." action={<div className="header-chip"><span className="status-dot" /> pattern engine / ready</div>} />
    <div className="scanner-toolbar"><div className="language-tabs">{(['move', 'solidity', 'rust'] as Language[]).map((item) => <button className={language === item ? 'active' : ''} key={item} onClick={() => selectLanguage(item)}><span className={`language-dot ${item}`} />{item === 'solidity' ? 'Solidity' : item[0].toUpperCase() + item.slice(1)}</button>)}</div><div className="toolbar-actions"><button className="toolbar-link" onClick={() => { setCode(''); setResult(null) }}><RotateCcw size={14} /> Clear</button><button className="toolbar-link" onClick={() => fileRef.current?.click()}><Upload size={14} /> Upload</button><input ref={fileRef} type="file" hidden accept=".move,.sol,.rs,.txt" onChange={(event) => void onFile(event.target.files?.[0])} /><Button onClick={() => void runScan()} disabled={isScanning}><Play size={14} /> {isScanning ? 'Analyzing…' : 'Run analysis'} <span className="button-shortcut">⌘ ↵</span></Button></div></div>
    <div className="scanner-layout">
      <section className={`code-editor panel ${dragging ? 'dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void onFile(event.dataTransfer.files[0]) }}>
        <div className="editor-top"><div className="file-tab"><FileCode2 size={14} /><span>untitled.{language === 'solidity' ? 'sol' : language === 'rust' ? 'rs' : 'move'}</span><span className="unsaved-dot" /></div><div className="editor-actions"><button title="Copy source" onClick={() => void copyCode}>{copied ? <Check size={14} /> : <Clipboard size={14} />}</button><button title="Download source" onClick={() => { const blob = new Blob([code], { type: 'text/plain' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `contract.${language === 'solidity' ? 'sol' : language}`; link.click() }}><Download size={14} /></button></div></div>
        <div className="code-area">{lines.map((line, index) => <div className="code-line" key={`${index}-${line}`}><span>{String(index + 1).padStart(2, '0')}</span><code className={line.includes('public entry') || line.includes('tx.origin') || line.includes('unsafe') ? 'code-highlight' : ''}>{line || ' '}</code></div>)}</div>
        {!code && <div className="drop-hint"><Upload size={20} /><strong>Drop a contract here</strong><span>or use Upload above · .move .sol .rs</span></div>}
      </section>
      <aside className="scan-sidebar"><div className="panel demo-panel"><div className="panel-heading"><div><span className="panel-kicker">STARTING POINTS</span><h2>Demo contracts</h2></div><WandSparkles size={16} className="panel-muted" /></div>{contracts.map((item) => <button className="demo-contract" key={item.name} onClick={() => loadDemo(item.name)}><div><strong>{item.name.replaceAll('_', ' ')}</strong><small>{item.vulnerability_count} findings · Move</small></div><span className={`risk-mini ${item.critical_count ? 'red' : 'amber'}`}>{item.critical_count ? `${item.critical_count}C` : `${item.high_count}H`}</span></button>)}<div className="demo-note">Samples are intentionally vulnerable. Use them to see the signal chain end to end.</div></div><div className="panel engine-panel"><span className="panel-kicker">ENGINE COVERAGE</span><div className="coverage-row"><span>Authorization</span><div><i style={{ width: '94%' }} /></div><b>94%</b></div><div className="coverage-row"><span>State mutation</span><div><i style={{ width: '81%' }} /></div><b>81%</b></div><div className="coverage-row"><span>Execution safety</span><div><i style={{ width: '76%' }} /></div><b>76%</b></div></div></aside>
    </div>
    {isScanning && <div className="scan-progress"><LoadingState label="Walking the AST · checking authorization · scoring risk…" /><div className="progress-bar"><i /></div></div>}
    {result && <section className="scan-results"><div className="results-head"><div><div className="eyebrow"><span className="eyebrow-line" />Analysis complete <StatusBadge label="pattern engine" /></div><h2>{result.vulnerabilities.length ? 'The source has exposed edges.' : 'No known patterns detected.'}</h2><p>{result.summary}</p></div><RiskRing score={result.risk_score.score} /></div><div className="results-grid"><div className="panel findings-panel"><div className="panel-heading"><div><span className="panel-kicker">FINDINGS / {String(result.vulnerabilities.length).padStart(2, '0')}</span><h2>Review queue</h2></div><div className="severity-counts"><span className="critical">{result.severity_counts.critical} critical</span><span className="high">{result.severity_counts.high} high</span><span className="medium">{result.severity_counts.medium} medium</span></div></div>{result.vulnerabilities.map((item: Finding, index: number) => <FindingRow key={`${item.title}-${index}`} finding={item} expanded={expanded === index} onToggle={() => setExpanded(expanded === index ? null : index)} />)}</div><div className="panel recommendation-panel"><span className="panel-kicker">NEXT MOVES</span><h2>Remediation order</h2><p>Fix the authorization boundary first. Everything downstream inherits its trust model.</p>{result.vulnerabilities.slice(0, 3).map((item, index) => <div className="remediation-row" key={item.title}><span>0{index + 1}</span><div><strong>{item.recommendation}</strong><small><SeverityBadge severity={item.severity} /></small></div></div>)}<button className="panel-link">Export finding report <Download size={13} /></button></div></div></section>}
  </div>
}
