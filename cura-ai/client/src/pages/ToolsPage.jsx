import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { checkInteract } from '../utils/api';
import { getMedicinePrices } from '../utils/priceData';

const LANGS = [
  { name:'English', code:'en-IN', flag:'🇬🇧' }, { name:'Hindi',   code:'hi-IN', flag:'🇮🇳' },
  { name:'Tamil',   code:'ta-IN', flag:'🌟'  }, { name:'Bengali', code:'bn-IN', flag:'🌸' },
  { name:'Telugu',  code:'te-IN', flag:'🌺'  }, { name:'Marathi', code:'mr-IN', flag:'🏔️' },
  { name:'Gujarati',code:'gu-IN', flag:'🦁'  }, { name:'Kannada', code:'kn-IN', flag:'🐘' },
];

const PHARMACIES = [
  { name:'Netmeds',   color:'#0A96FF', bg:'rgba(10,150,255,.11)', border:'rgba(10,150,255,.28)',
    url:(name,salt)=>`https://www.netmeds.com/catalogsearch/result?q=${encodeURIComponent(salt||name)}` },
  { name:'PharmEasy', color:'#FF7F00', bg:'rgba(255,127,0,.11)',  border:'rgba(255,127,0,.28)',
    url:(name,salt)=>`https://pharmeasy.in/search/all?name=${encodeURIComponent(salt||name)}` },
  { name:'1mg',       color:'#E8192C', bg:'rgba(232,25,44,.09)',  border:'rgba(232,25,44,.22)',
    url:(name,salt)=>`https://www.1mg.com/search/all?name=${encodeURIComponent(salt||name)}` },
  { name:'Apollo',    color:'#0066CC', bg:'rgba(0,102,204,.09)',  border:'rgba(0,102,204,.22)',
    url:(name,salt)=>`https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(salt||name)}` },
  { name:'MedPlus',   color:'#009B3A', bg:'rgba(0,155,58,.09)',   border:'rgba(0,155,58,.20)',
    url:(name,salt)=>`https://www.medplusmart.com/search#searchTerm=${encodeURIComponent(salt||name)}` },
];

let _stopped = false;

export default function ToolsPage({ toast }) {
  const { state, profile, dispatch } = useApp();
  const [sec,       setSec]      = useState('prices');
  const [intLoad,   setIntLoad]  = useState(false);
  const [speaking,  setSpeaking] = useState(false);
  const [voiceMap,  setVoiceMap] = useState({});
  const meds = profile.result?.medicines || [];

  // Prices are instant — compute from built-in DB
  const priceData = meds.length > 0 ? getMedicinePrices(meds) : [];
  const maxSave   = priceData.length ? Math.max(...priceData.map(p => p.savings_pct)) : 0;

  useEffect(() => {
    function checkVoices() {
      const voices = window.speechSynthesis.getVoices();
      const m = {};
      LANGS.forEach(l => { m[l.code] = voices.some(v => v.lang===l.code || v.lang.startsWith(l.code.split('-')[0])); });
      setVoiceMap(m);
    }
    checkVoices();
    window.speechSynthesis.onvoiceschanged = checkVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  async function checkInteractions() {
    if (meds.length < 2) { toast.warn('Need 2+ medicines to check'); return; }
    setIntLoad(true);
    try {
      const data = await checkInteract(meds);
      dispatch({ type:'SET_INT', v:data });
      if (data.overall_risk==='high')   toast.err('⚠️ High-risk interaction found!');
      else if (data.overall_risk==='medium') toast.warn('⚠️ Moderate interaction found');
      else toast.ok('✅ No major interactions!');
    } catch(e) { toast.err(e.message); }
    finally { setIntLoad(false); }
  }

  function speak() {
    if (!profile.result)         { toast.warn('Scan a document first'); return; }
    if (!window.speechSynthesis) { toast.err('Voice not supported — use Chrome'); return; }
    const lang   = LANGS.find(l => l.name===state.language) || LANGS[0];
    const voices = window.speechSynthesis.getVoices();
    const voice  = voices.find(v=>v.lang===lang.code)
                || voices.find(v=>v.lang.startsWith(lang.code.split('-')[0]))
                || voices.find(v=>v.lang.startsWith('en')) || null;
    if (voice && !voice.lang.startsWith(lang.code.split('-')[0]) && lang.code!=='en-IN')
      toast.warn(`No ${lang.name} voice — reading in English`);
    const r = profile.result;
    const sentences = [
      r.patient_name ? `Patient: ${r.patient_name}.` : '',
      r.diagnosis    ? `Diagnosis: ${r.diagnosis}.`  : '',
      ...(r.medicines||[]).map(m=>`${m.name}${m.dosage?' '+m.dosage:''}${m.frequency?', '+m.frequency:''}${m.instructions?'. '+m.instructions:''}.`),
      ...(r.lab_results||[]).filter(l=>l.status!=='normal').map(l=>`${l.test_name}: ${l.value}${l.unit?' '+l.unit:''}, ${l.status}.`),
      r.instructions ? `Instructions: ${r.instructions}.` : '',
      r.follow_up    ? `Follow up: ${r.follow_up}.`    : '',
    ].filter(Boolean);
    _stopped = false; window.speechSynthesis.cancel(); setSpeaking(true);
    let idx = 0;
    function next() {
      if (_stopped||idx>=sentences.length) { setSpeaking(false); if(!_stopped) toast.ok('🔊 Done!'); return; }
      const u = new SpeechSynthesisUtterance(sentences[idx].trim());
      u.voice=voice; u.lang=voice?.lang||'en-IN'; u.rate=0.82; u.pitch=1.05; u.volume=1;
      u.onend=()=>{ idx++; if(!_stopped) setTimeout(next,80); };
      u.onerror=()=>{ idx++; if(!_stopped) next(); };
      window.speechSynthesis.speak(u);
    }
    voices.length===0?(window.speechSynthesis.onvoiceschanged=()=>{window.speechSynthesis.onvoiceschanged=null;next();}):next();
    toast(`🔊 Reading in ${voice?.lang.startsWith(lang.code.split('-')[0])?lang.name:'English'}…`);
  }

  const interact = state.interactions;
  const SECS = [
    {id:'prices',       lbl:'💰 Prices'},
    {id:'interactions', lbl:'⚗️ Drug Check'},
    {id:'voice',        lbl:'🔊 Read Aloud'},
  ];

  return (
    <div className="au">
      <div className="sec-tabs">
        {SECS.map(s=>(
          <button key={s.id} className={`sec-tab${sec===s.id?' active':''}`} onClick={()=>setSec(s.id)}
            style={{background:sec===s.id?'linear-gradient(135deg,#7C3AED,#EC4899)':'var(--surface)',color:sec===s.id?'#fff':'var(--mu)'}}>
            {s.lbl}
          </button>
        ))}
      </div>

      {/* ════════ PRICES — INSTANT ════════ */}
      {sec==='prices' && (
        <>
          {meds.length === 0 ? (
            <div className="empty" style={{padding:'32px 16px'}}>
              <span style={{fontSize:48,display:'block',marginBottom:12}}>💊</span>
              <div style={{fontSize:15,fontWeight:800,color:'var(--tx)',fontFamily:'Nunito,sans-serif',marginBottom:6}}>No medicines loaded</div>
              <div style={{fontSize:13,color:'var(--mu)',fontWeight:600}}>Scan a prescription first to compare prices.</div>
            </div>
          ) : (
            <>
              {/* Savings banner */}
              {maxSave > 30 && (
                <div className="card card-t api" style={{display:'flex',alignItems:'center',gap:14,marginBottom:14}}>
                  <span style={{fontSize:36}}>🎉</span>
                  <div>
                    <div style={{fontSize:15,fontWeight:900,color:'var(--teal)',fontFamily:'Nunito,sans-serif'}}>Save up to {maxSave}% with generics!</div>
                    <div style={{fontSize:12,color:'var(--mu)',fontWeight:600}}>Ask pharmacist for salt/generic name. Jan Aushadhi saves the most.</div>
                  </div>
                </div>
              )}

              {/* Per-medicine price card */}
              {priceData.map((item, i) => {
                const searchQ = item.salt || item.generic_name || item.name;
                return (
                  <div key={i} className="card" style={{marginBottom:12}}>
                    {/* Header */}
                    <div style={{display:'flex',alignItems:'flex-start',gap:10,marginBottom:12}}>
                      <div style={{width:44,height:44,borderRadius:14,background:'linear-gradient(135deg,#7C3AED,#EC4899)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0,boxShadow:'var(--s-violet)'}}>💊</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif'}}>{item.name} {item.dosage}</div>
                        {item.salt && <div style={{fontSize:12,color:'var(--teal)',fontWeight:700,marginTop:2}}>Salt: {item.salt}</div>}
                      </div>
                    </div>

                    {/* Price comparison */}
                    {item.found ? (
                      <>
                        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:10}}>
                          <div style={{background:'rgba(239,68,68,.08)',borderRadius:12,padding:'12px',textAlign:'center',boxShadow:'var(--ssm)'}}>
                            <div style={{fontSize:10,color:'var(--mu)',fontWeight:800,textTransform:'uppercase',letterSpacing:'.06em',marginBottom:4}}>Branded MRP</div>
                            <div style={{fontSize:16,fontWeight:900,color:'var(--red)',fontFamily:'Nunito,sans-serif'}}>{item.branded_price}</div>
                          </div>
                          <div style={{background:'rgba(20,184,166,.10)',borderRadius:12,padding:'12px',textAlign:'center',boxShadow:'var(--ssm)'}}>
                            <div style={{fontSize:10,color:'var(--mu)',fontWeight:800,textTransform:'uppercase',letterSpacing:'.06em',marginBottom:4}}>Generic / Jan Aushadhi</div>
                            <div style={{fontSize:16,fontWeight:900,color:'var(--teal)',fontFamily:'Nunito,sans-serif'}}>{item.generic_price}</div>
                          </div>
                        </div>
                        {item.savings_pct > 0 && (
                          <div style={{background:'rgba(20,184,166,.10)',border:'1.5px solid rgba(20,184,166,.28)',borderRadius:10,padding:'8px 12px',marginBottom:10,fontSize:12,fontWeight:800,color:'var(--teal)',fontFamily:'Nunito,sans-serif'}}>
                            💰 Save {item.savings_pct}% — ask for <strong>"{item.salt}"</strong> at Jan Aushadhi Kendra
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{background:'var(--surf2)',borderRadius:10,padding:'10px 12px',marginBottom:10,fontSize:12,color:'var(--mu)',fontWeight:600}}>
                        ℹ️ Price not in our database — search below for live prices
                      </div>
                    )}

                    {/* Pharmacy buttons */}
                    <div style={{fontSize:11,color:'var(--mu)',fontWeight:900,textTransform:'uppercase',letterSpacing:'.06em',marginBottom:7}}>
                      🛒 Check live price on:
                    </div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
                      {PHARMACIES.map(ph=>(
                        <a key={ph.name} href={ph.url(item.name, searchQ)} target="_blank" rel="noopener noreferrer"
                          style={{display:'inline-flex',alignItems:'center',gap:4,borderRadius:10,padding:'8px 12px',fontSize:12,fontWeight:800,textDecoration:'none',background:ph.bg,color:ph.color,border:`1.5px solid ${ph.border}`,boxShadow:'var(--ssm)',transition:'transform .18s',fontFamily:'Nunito,sans-serif'}}
                          onMouseOver={e=>e.currentTarget.style.transform='translateY(-2px)'}
                          onMouseOut={e=>e.currentTarget.style.transform='none'}>
                          {ph.name} ↗
                        </a>
                      ))}
                      <a href="https://janaushadhi.gov.in/productlist.aspx" target="_blank" rel="noopener noreferrer"
                        style={{display:'inline-flex',alignItems:'center',gap:4,borderRadius:10,padding:'8px 12px',fontSize:12,fontWeight:800,textDecoration:'none',background:'rgba(124,58,237,.09)',color:'var(--violet)',border:'1.5px solid rgba(124,58,237,.22)',boxShadow:'var(--ssm)',fontFamily:'Nunito,sans-serif'}}>
                        🇮🇳 Jan Aushadhi ↗
                      </a>
                    </div>
                  </div>
                );
              })}

              <div style={{fontSize:11,color:'var(--mu)',textAlign:'center',lineHeight:1.9,padding:'4px 0 10px',fontWeight:600}}>
                ⚠️ Estimated prices for reference only. Check pharmacy sites for exact current prices.<br/>
                Jan Aushadhi has the lowest prices — find your nearest centre at janaushadhi.gov.in
              </div>
            </>
          )}
        </>
      )}

      {/* ════════ DRUG INTERACTIONS ════════ */}
      {sec==='interactions' && (
        <>
          <div className="card" style={{marginBottom:14}}>
            <div style={{fontSize:14,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif',marginBottom:6}}>⚗️ Drug Interaction Checker</div>
            <div style={{fontSize:13,color:'var(--tx2)',lineHeight:1.65,marginBottom:14,fontWeight:600}}>Check if your medicines are safe to take together.</div>
            <button className="btn btn-fun btn-w" onClick={checkInteractions} disabled={intLoad||meds.length<2}>
              {intLoad?'⏳ Checking…':`⚗️ Check ${meds.length} Medicines`}
            </button>
            {meds.length<2&&<div style={{fontSize:11,color:'var(--mu)',textAlign:'center',marginTop:8,fontWeight:600}}>Need 2+ medicines from your scan</div>}
          </div>

          {interact&&(
            <>
              <div className={`card ${interact.overall_risk==='high'?'card-r':interact.overall_risk==='medium'?'card-o':'card-g'}`} style={{marginBottom:14}}>
                <div style={{fontSize:14,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif',marginBottom:4}}>
                  {interact.overall_risk==='high'?'🔴':interact.overall_risk==='medium'?'🟠':'✅'} Risk: <span style={{textTransform:'capitalize'}}>{interact.overall_risk}</span>
                </div>
                <div style={{fontSize:13,color:'var(--tx2)',lineHeight:1.6,fontWeight:600}}>{interact.summary}</div>
              </div>
              {interact.pairs?.length>0?interact.pairs.map((p,i)=>(
                <div key={i} className={`int-card ${p.severity}`}>
                  <div style={{display:'flex',gap:10}}>
                    <span style={{fontSize:22,flexShrink:0}}>{{minor:'⚠️',moderate:'🟠',major:'🔴',contraindicated:'🚨'}[p.severity]||'⚠️'}</span>
                    <div>
                      <div style={{fontSize:13,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif',marginBottom:3}}>
                        {p.drug1} + {p.drug2}
                        <span style={{fontSize:10,fontWeight:800,textTransform:'uppercase',marginLeft:8,color:p.severity==='major'?'var(--red)':p.severity==='moderate'?'var(--orange)':'var(--yellow)'}}>[{p.severity}]</span>
                      </div>
                      <div style={{fontSize:12,color:'var(--tx2)',lineHeight:1.6,fontWeight:600}}>{p.description}</div>
                      {p.recommendation&&<div style={{fontSize:12,fontWeight:800,color:'var(--teal)',marginTop:4}}>→ {p.recommendation}</div>}
                    </div>
                  </div>
                </div>
              )):(
                <div className="card card-g" style={{textAlign:'center',padding:24}}>
                  <div style={{fontSize:32,marginBottom:8}}>✅</div>
                  <div style={{fontSize:14,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif'}}>No significant interactions!</div>
                  <div style={{fontSize:12,color:'var(--mu)',marginTop:4,fontWeight:600}}>These medicines appear safe together</div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ════════ VOICE ════════ */}
      {sec==='voice'&&(
        <div className="card">
          <div style={{fontSize:14,fontWeight:900,color:'var(--tx)',fontFamily:'Nunito,sans-serif',marginBottom:6}}>🔊 Read Prescription Aloud</div>
          <div style={{fontSize:13,color:'var(--tx2)',lineHeight:1.65,marginBottom:14,fontWeight:600}}>Perfect for elderly patients. Select language below.</div>
          <div className="lang-grid">
            {LANGS.map(l=>{
              const avail=voiceMap[l.code]; const active=state.language===l.name;
              return(
                <button key={l.name} className={`lang-pill${active?' active':''}`}
                  onClick={()=>dispatch({type:'SET_LANG',v:l.name})}
                  style={{background:active?'linear-gradient(135deg,#7C3AED,#EC4899)':'var(--surface)',color:active?'#fff':'var(--mu)',opacity:avail===false?0.65:1}}>
                  {l.flag} {l.name}
                  {avail===true&&<span style={{fontSize:8,display:'block',color:active?'rgba(255,255,255,.8)':'var(--teal)',fontWeight:700}}>✓ available</span>}
                  {avail===false&&<span style={{fontSize:8,display:'block',color:'var(--orange)',fontWeight:700}}>not installed</span>}
                </button>
              );
            })}
          </div>
          {state.language!=='English'&&voiceMap[LANGS.find(l=>l.name===state.language)?.code]===false&&(
            <div style={{marginBottom:14,fontSize:12,color:'var(--orange)',background:'rgba(249,115,22,.08)',borderRadius:10,padding:'10px 12px',fontWeight:600,lineHeight:1.7}}>
              ⚠️ No {state.language} voice on this device — will read in English.<br/>
              Install: Settings → Accessibility → Text-to-Speech → Add {state.language} voice
            </div>
          )}
          <div className="btn-row">
            <button className="btn btn-fun" style={{flex:1}} onClick={speak} disabled={speaking||!profile.result}>{speaking?'🔊 Reading…':'▶ Read Aloud'}</button>
            <button className="btn btn-g" onClick={()=>{_stopped=true;window.speechSynthesis?.cancel();setSpeaking(false);toast('⏹ Stopped');}} disabled={!speaking}>⏹ Stop</button>
          </div>
        </div>
      )}
    </div>
  );
}
