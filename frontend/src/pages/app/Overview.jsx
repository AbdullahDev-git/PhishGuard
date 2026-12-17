import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icons'

const RECENT = [
  { msg: 'Urgent: Verify your payroll direct deposit within 24h', channel: 'EMAIL', verdict: 'PHISHING', conf: '96.4%', to: '/app/results' },
  { msg: 'USPS: Package #88412 held due to incomplete address', channel: 'SMS', verdict: 'PHISHING', conf: '93.1%' },
  { msg: 'GitHub: [security] New SSH key added to your account', channel: 'EMAIL', verdict: 'LEGITIMATE', conf: '98.7%' },
  { msg: 'Invoice #INV-9021 overdue — confirm wire details', channel: 'EMAIL', verdict: 'UNCERTAIN', conf: '58.2%' },
]

function verdictClass(v) {
  if (v === 'PHISHING') return 'status-pill status-phishing'
  if (v === 'LEGITIMATE') return 'status-pill status-legit'
  return 'status-pill status-uncertain'
}
function verdictLabel(v) {
  if (v === 'PHISHING') return 'Phishing'
  if (v === 'LEGITIMATE') return 'Legitimate'
  return 'Uncertain'
}

export default function Overview() {
  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">COMMAND CENTER</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">ILLUSTRATIVE DEMO DATA</span>
            </div>
            <h1 className="page-h1">Security, at a glance.</h1>
          </div>
          <Link to="/app/scanner" className="btn btn-primary"><Icon name="radar" size={18} />Inspect Message</Link>
        </div>
      </header>

      <section className="section-block" style={{display:'grid', gridTemplateColumns:'minmax(0,7fr) minmax(0,5fr)', gap:32}}>
        <div style={{display:'flex', flexDirection:'column', justifyContent:'space-between', gap:24}}>
          <div>
            <span className="kpi-label">THREAT DETECTION SUMMARY (30D DEMO)</span>
            <div style={{display:'flex', flexWrap:'wrap', alignItems:'baseline', gap:'8px 24px', marginTop:8}}>
              <span style={{fontFamily:'var(--mono)', fontSize:44, lineHeight:'48px', letterSpacing:'-1.2px', fontWeight:700, color:'var(--on-surface)', fontVariantNumeric:'tabular-nums'}}>1,428</span>
              <span className="body-lg text-secondary">messages analyzed across Email &amp; SMS channels</span>
            </div>
            <p className="body-md text-secondary" style={{marginTop:8, maxWidth:'65ch'}}>
              <span style={{color:'var(--danger)', fontWeight:500, fontVariantNumeric:'tabular-nums'}}>184 threats intercepted</span> before user interaction, with <span style={{color:'var(--warning)', fontWeight:500, fontVariantNumeric:'tabular-nums'}}>90 messages</span> flagged for manual review.
            </p>
          </div>

          <div className="kpi-grid-4">
            <div className="kpi-item bordered"><span className="kpi-label">Email Phishing</span><span className="kpi-value" style={{color:'var(--danger)'}}>112</span><span className="kpi-meta">60.9% of threats</span></div>
            <div className="kpi-item bordered"><span className="kpi-label">SMS Smishing</span><span className="kpi-value" style={{color:'var(--danger)'}}>72</span><span className="kpi-meta">39.1% of threats</span></div>
            <div className="kpi-item bordered"><span className="kpi-label">Mean Confidence</span><span className="kpi-value" style={{color:'var(--primary)'}}>94.2%</span><span className="kpi-meta">Calibrated score</span></div>
            <div className="kpi-item"><span className="kpi-label">Uncertain Queue</span><span className="kpi-value" style={{color:'var(--warning)'}}>90</span><span className="kpi-meta">6.3% of total</span></div>
          </div>
        </div>

        <div className="panel-box panel-pad" style={{display:'flex', flexDirection:'column', justifyContent:'space-between', gap:16}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:16}}>
            <h2 className="title-md" style={{color:'var(--on-surface)'}}>Threat Distribution</h2>
            <span className="mono-sm text-secondary">n = 1,428</span>
          </div>

          <div style={{display:'flex', flexDirection:'column', gap:16, margin:'8px 0'}}>
            <div style={{width:'100%', height:12, borderRadius:2, overflow:'hidden', display:'flex', background:'var(--surface-container-low)', border:'1px solid var(--outline-variant)'}}>
              <div style={{width:'80.8%', background:'var(--success)', height:'100%'}} title="Legitimate: 80.8%"></div>
              <div style={{width:'6.3%', background:'var(--warning)', height:'100%'}} title="Uncertain: 6.3%"></div>
              <div style={{width:'12.9%', background:'var(--danger)', height:'100%'}} title="Phishing: 12.9%"></div>
            </div>
            <div style={{display:'flex', flexDirection:'column', gap:12, paddingTop:8}}>
              {[
                {label:'Legitimate', n:'1,154', pct:'80.8%', color:'var(--success)', pctColor:'var(--on-surface)'},
                {label:'Phishing / Scam', n:'184', pct:'12.9%', color:'var(--danger)', pctColor:'var(--danger)'},
                {label:'Uncertain / Review', n:'90', pct:'6.3%', color:'var(--warning)', pctColor:'var(--warning)'},
              ].map(r => (
                <div key={r.label} style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, fontSize:13}}>
                  <div style={{display:'flex', alignItems:'center', gap:10}}>
                    <span style={{width:10,height:10,borderRadius:2,background:r.color,flexShrink:0}} aria-hidden="true"></span>
                    <span style={{color:'var(--on-surface)'}}>{r.label}</span>
                  </div>
                  <div style={{display:'flex', alignItems:'center', gap:16, fontFamily:'var(--mono)', fontSize:13, fontVariantNumeric:'tabular-nums'}}>
                    <span className="text-secondary">{r.n}</span>
                    <span style={{color:r.pctColor, width:56, textAlign:'right'}}>{r.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{paddingTop:12, borderTop:'1px solid var(--outline-variant)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, flexWrap:'wrap'}}>
            <span className="mono-sm text-secondary">Top vector: Credential Harvesting</span>
            <Link to="/app/model" className="label-md text-primary">Model metrics →</Link>
          </div>
        </div>
      </section>

      <section className="section-block" style={{display:'grid', gridTemplateColumns:'minmax(0,8fr) minmax(0,4fr)', gap:32, borderBottom:'none'}}>
        <div style={{display:'flex', flexDirection:'column', gap:16}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:16}}>
            <h2 className="title-lg" style={{color:'var(--on-surface)'}}>Recent Scans</h2>
            <Link to="/app/history" className="label-md text-secondary">View full log →</Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Message</th><th>Channel</th><th>Verdict</th><th className="text-right">Confidence</th></tr></thead>
              <tbody>
                {RECENT.map((r, i) => (
                  <tr key={i}>
                    <td>{r.to ? <Link to={r.to} className="td-link">{r.msg}</Link> : r.msg}</td>
                    <td className="td-mono td-muted">{r.channel}</td>
                    <td><span className={verdictClass(r.verdict)}><span className="dot"></span>{verdictLabel(r.verdict)}</span></td>
                    <td className="td-mono text-right">{r.conf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:16}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:16}}>
            <h2 className="title-lg" style={{color:'var(--on-surface)'}}>AI Model Status</h2>
            <span className="mono-sm text-secondary">DEMO</span>
          </div>
          <div className="panel-box panel-pad" style={{display:'flex', flexDirection:'column', gap:16}}>
            <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, paddingBottom:16, borderBottom:'1px solid var(--outline-variant)'}}>
              <div>
                <span className="kpi-label">Email Pipeline</span>
                <p className="title-md" style={{color:'var(--on-surface)'}}>Linear SVM + TF-IDF</p>
                <span className="mono-sm text-secondary">F1: 0.962 (Illustrative)</span>
              </div>
              <span className="badge badge-primary badge-mono">READY</span>
            </div>
            <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, paddingBottom:16, borderBottom:'1px solid var(--outline-variant)'}}>
              <div>
                <span className="kpi-label">SMS Pipeline</span>
                <p className="title-md" style={{color:'var(--on-surface)'}}>Logistic Regression</p>
                <span className="mono-sm text-secondary">F1: 0.948 (Illustrative)</span>
              </div>
              <span className="badge badge-primary badge-mono">READY</span>
            </div>
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:13}}>
              <span className="text-secondary">Avg inference latency</span>
              <span className="mono-md" style={{color:'var(--on-surface)', fontVariantNumeric:'tabular-nums'}}>18 ms</span>
            </div>
            <p className="body-sm text-secondary" style={{paddingTop:8, borderTop:'1px solid var(--outline-variant)'}}>Metrics shown are illustrative benchmarks. Connect trained scikit-learn artifacts to enable live scoring.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
