import { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import UploadZone from '../components/UploadZone';
import MedCard from '../components/MedCard';
import LabCard from '../components/LabCard';
import { processFiles } from '../utils/imageUtils';
import { scanDoc } from '../utils/api';

function KeyBanner({ onClose }) {
  return (
    <div className="key-banner">
      <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
        <span style={{ fontSize:28 }}>🔑</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:900, color:'var(--red)', fontFamily:'Nunito,sans-serif', marginBottom:8 }}>Groq API Key Error</div>
          <div style={{ fontSize:12, color:'var(--tx2)', lineHeight:1.9, background:'var(--surf2)', borderRadius:12, padding:'10px 14px', marginBottom:10 }}>
            <div>1. Go to <a href="https://console.groq.com" target="_blank" rel="noopener" style={{ color:'var(--violet)', fontWeight:800 }}>console.groq.com</a> (free)</div>
            <div>2. <strong>API Keys → Create API Key</strong></div>
            <div>3. Copy key (starts with <code style={{ background:'rgba(0,0,0,.06)', padding:'1px 6px', borderRadius:5 }}>gsk_…</code>)</div>
            <div>4. Open <code style={{ background:'rgba(0,0,0,.06)', padding:'1px 6px', borderRadius:5 }}>server\.env</code> in Notepad</div>
            <div>5. Set <code style={{ background:'rgba(0,0,0,.06)', padding:'1px 6px', borderRadius:5 }}>GROQ_API_KEY=gsk_your_key</code></div>
            <div>6. Restart server (Ctrl+C → npm run dev)</div>
          </div>
          <button onClick={onClose} style={{ fontSize:11, fontWeight:700, color:'var(--mu)', background:'transparent', border:'none', cursor:'pointer', textDecoration:'underline', fontFamily:'Nunito,sans-serif' }}>Dismiss</button>
        </div>
      </div>
    </div>
  );
}

const DOC_ICONS = { lab_report:'🧪', blood_test:'🩸', medical_bill:'💸', discharge_summary:'🏥', prescription:'📋', radiology:'🫀' };

export default function ScanPage({ toast }) {
  const { profile, dispatch } = useApp();
  const [loading,  setLoading]  = useState(false);
  const [progress, setProgress] = useState('');
  const [previews, setPreviews] = useState([]);
  const [files,    setFiles]    = useState([]);
  const [keyErr,   setKeyErr]   = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  const r = profile.result;

  const onFiles = useCallback(async fs => {
    setFiles(fs); setKeyErr(false);
    const imgs = [...fs].filter(f => f.type.startsWith('image/')).slice(0, 4);
    const prev = await Promise.all(imgs.map(f => new Promise(res => {
      const rd = new FileReader(); rd.onload = e => res(e.target.result); rd.readAsDataURL(f);
    })));
    setPreviews(prev);
  }, []);

  const analyze = useCallback(async () => {
    if (!files.length) return;
    setLoading(true); setProgress('Preparing…'); setKeyErr(false);
    try {
      const { base64, mimeType } = await processFiles(files, setProgress);
      setProgress('AI analysing… (10–20 sec)');
      const { result } = await scanDoc(base64, mimeType);
      dispatch({ type: 'SET_RESULT', v: result });
      toast.ok('✅ Analysis complete! Tap 💾 to save.');
      setPreviews([]); setFiles([]);
    } catch (e) {
      const m = e.message || '';
      if (m.includes('API Key') || m.includes('401') || m.includes('🔑')) setKeyErr(true);
      else toast.err(m || 'Analysis failed. Try again.');
    } finally { setLoading(false); setProgress(''); }
  }, [files, dispatch, toast]);

  function saveDoc() {
    dispatch({ type: 'SAVE_DOC', v: { label: saveLabel.trim() } });
    setSaveLabel(''); setShowSaveInput(false);
    toast.ok('💾 Saved to history!');
  }

  // ── No result ──────────────────────────────────────────
  if (!r) return (
    <div className="au">
      {keyErr && <KeyBanner onClose={() => setKeyErr(false)} />}
      <UploadZone onFiles={onFiles} loading={loading} progress={progress} />

      {previews.length > 0 && !loading && (
        <div className="card" style={{ marginTop:14 }}>
          <div style={{ display:'flex', gap:8, overflowX:'auto', marginBottom:12 }}>
            {previews.map((src,i) => (
              <img key={i} src={src} alt="" style={{ height:80, borderRadius:12, objectFit:'cover', flexShrink:0, boxShadow:'var(--ssm)' }}/>
            ))}
            {files.length > previews.length && (
              <div style={{ height:80, minWidth:64, borderRadius:12, background:'var(--surf2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:900, color:'var(--mu)', flexShrink:0 }}>
                +{files.length - previews.length}
              </div>
            )}
          </div>
          <div style={{ fontSize:13, color:'var(--mu)', marginBottom:12, fontWeight:600 }}>
            {files.length} file{files.length > 1 ? 's' : ''} ready
            {files.some(f => f.type === 'application/pdf') ? ' · PDF will be fully processed' : ''}
          </div>
          <button className="btn btn-fun btn-w" onClick={analyze}>🔬 Analyse with AI</button>
          <button className="btn btn-g btn-w" style={{ marginTop:8 }} onClick={() => { setPreviews([]); setFiles([]); }}>✕ Clear</button>
        </div>
      )}

      {/* Saved docs quick access */}
      {(profile.savedDocs?.length || 0) > 0 && (
        <>
          <div className="sl" style={{ marginTop:20 }}>📂 Recent Scans — tap to reload</div>
          {profile.savedDocs.slice(0, 3).map(doc => (
            <div key={doc.id} className="card" style={{ marginBottom:10, cursor:'pointer' }}
              onClick={() => { dispatch({ type:'LOAD_DOC', v:doc.id }); toast.ok('📂 Loaded: ' + (doc.label || doc.docType)); }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:44, height:44, borderRadius:14, background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, boxShadow:'var(--s-violet)', flexShrink:0 }}>
                  {DOC_ICONS[doc.docType] || '📄'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:900, color:'var(--tx)', fontFamily:'Nunito,sans-serif' }}>
                    {doc.label || (doc.docType||'document').replace(/_/g,' ')}
                  </div>
                  <div style={{ fontSize:11, color:'var(--mu)', marginTop:2, fontWeight:600 }}>
                    {doc.patient && doc.patient + ' · '}{doc.savedAt}
                    {doc.medCount > 0 && ` · ${doc.medCount} med${doc.medCount>1?'s':''}`}
                    {doc.labCount > 0 && ` · ${doc.labCount} lab${doc.labCount>1?'s':''}`}
                  </div>
                </div>
                <span style={{ fontSize:18, color:'var(--mu)' }}>›</span>
              </div>
            </div>
          ))}
          {profile.savedDocs.length > 3 && (
            <button className="btn btn-g btn-w" style={{ marginTop:2 }} onClick={() => dispatch({ type:'SET_TAB', v:'history' })}>
              📂 View All {profile.savedDocs.length} Saved Scans
            </button>
          )}
        </>
      )}

      <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:18 }}>
        {['📋 Prescription','🧪 Lab Report','💸 Bill','📄 Discharge Summary','✍️ Handwritten'].map(c => (
          <span key={c} className="chip chip-mu">{c}</span>
        ))}
      </div>
    </div>
  );

  // ── Results ────────────────────────────────────────────
  const meds     = r.medicines    || [];
  const labs     = r.lab_results  || [];
  const vit      = r.vitals       || {};
  const abnormal = labs.filter(l => ['high','low','critical'].includes(l.status)).length;
  const critical = labs.filter(l => l.status === 'critical').length;

  return (
    <div className="au">
      {/* Save banner */}
      {!showSaveInput ? (
        <div style={{ display:'flex', gap:8, marginBottom:14 }}>
          <button className="btn btn-fun" style={{ flex:1 }} onClick={() => setShowSaveInput(true)}>
            💾 Save to History
          </button>
          <button className="btn btn-g btn-sm" onClick={() => dispatch({ type:'RESET' })}>🔄 New</button>
        </div>
      ) : (
        <div className="card card-v" style={{ marginBottom:14 }}>
          <div style={{ fontSize:13, fontWeight:700, color:'var(--tx)', marginBottom:8 }}>Add a label (optional):</div>
          <input className="clay-input" type="text" value={saveLabel}
            onChange={e => setSaveLabel(e.target.value)} placeholder="e.g. Dad's checkup March 2026"
            style={{ marginBottom:10 }} onKeyDown={e => e.key === 'Enter' && saveDoc()} autoFocus />
          <div className="btn-row">
            <button className="btn btn-fun" style={{ flex:1 }} onClick={saveDoc}>💾 Save</button>
            <button className="btn btn-g" onClick={() => setShowSaveInput(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="card card-v" style={{ marginBottom:14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
          <div style={{ width:52, height:52, borderRadius:18, background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, boxShadow:'var(--s-violet)', flexShrink:0 }}>
            {DOC_ICONS[r.document_type] || '📄'}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:15, fontWeight:900, color:'var(--tx)', fontFamily:'Nunito,sans-serif', textTransform:'capitalize' }}>
              {(r.document_type || 'Document').replace(/_/g,' ')}
              {r.is_handwritten && <span className="chip chip-v" style={{ fontSize:9, marginLeft:8 }}>✍️ Handwritten</span>}
            </div>
            <div style={{ fontSize:12, color:'var(--mu)', marginTop:1, fontWeight:600 }}>{r.date || 'Date not found'}</div>
          </div>
          <span className={`chip ${r.confidence==='high'?'chip-g':r.confidence==='medium'?'chip-o':'chip-r'}`} style={{ fontSize:10 }}>
            {r.confidence==='high'?'✅ High':r.confidence==='medium'?'⚠️ Medium':'🔴 Low'}
          </span>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, fontSize:12, marginBottom:10 }}>
          {r.patient_name && <IR ic="👤" v={`${r.patient_name}${r.patient_age?', '+r.patient_age:''}${r.patient_gender?' ('+r.patient_gender+')':''}`} />}
          {r.doctor_name  && <IR ic="👨‍⚕️" v={`Dr. ${r.doctor_name}${r.doctor_qualification?' ('+r.doctor_qualification+')':''}`} />}
          {r.hospital     && <IR ic="🏥" v={r.hospital} span />}
          {r.diagnosis    && <IR ic="📌" v={r.diagnosis} span bold />}
        </div>

        {r.summary && <div style={{ fontSize:13, color:'var(--tx2)', lineHeight:1.65, borderTop:'2px dashed rgba(124,58,237,.15)', paddingTop:10, fontWeight:600 }}>{r.summary}</div>}
        {critical > 0 && <div className="warn-strip" style={{ marginTop:10, fontSize:13, padding:'11px 14px' }}>🚨 {critical} CRITICAL — see doctor immediately!</div>}
        {abnormal > 0 && critical === 0 && <div style={{ marginTop:10, background:'rgba(249,115,22,.09)', border:'2px solid rgba(249,115,22,.25)', borderRadius:12, padding:'9px 12px', fontSize:12, color:'var(--orange)', fontWeight:700 }}>⚠️ {abnormal} abnormal — tap each result below</div>}
        {r.reading_notes && <div style={{ marginTop:6, fontSize:11, color:'var(--mu)', fontStyle:'italic', fontWeight:600 }}>📝 {r.reading_notes}</div>}
      </div>

      {(meds.length > 0 || labs.length > 0) && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-lbl">💊 Medicines</div>
            <div className="stat-val" style={{ background:'linear-gradient(135deg,#7C3AED,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{meds.length}</div>
            <div className="stat-sub">Tap each for details</div>
          </div>
          <div className="stat-card">
            <div className="stat-lbl">🧪 Lab Tests</div>
            <div className="stat-val" style={{ color:abnormal>0?'var(--red)':'var(--teal)' }}>{labs.length}</div>
            <div className="stat-sub" style={{ color:abnormal>0?'var(--red)':'var(--teal)' }}>{abnormal>0?`${abnormal} need attention`:'All in range ✅'}</div>
          </div>
        </div>
      )}

      {meds.length > 0 && <><div className="sl">💊 Medicines ({meds.length})</div>{meds.map((m,i) => <MedCard key={i} med={m} idx={i}/>)}</>}
      {labs.length > 0 && <><div className="sl">🧪 Lab Results ({labs.length})</div>{labs.map((l,i) => <LabCard key={i} lab={l} idx={i}/>)}</>}

      {Object.values(vit).some(Boolean) && (
        <><div className="sl">❤️ Vitals</div>
        <div className="card">
          {[['🩺 Blood Pressure',vit.blood_pressure],['💓 Pulse',vit.pulse],['🌡️ Temp',vit.temperature],['⚖️ Weight',vit.weight],['📏 Height',vit.height],['📊 BMI',vit.bmi],['🫁 SpO2',vit.spo2],['🩸 Blood Sugar',vit.blood_sugar]].filter(([,v])=>v).map(([k,v])=>(
            <div key={k} className="vital-row"><div style={{ flex:1, fontSize:13, color:'var(--tx2)', fontWeight:700 }}>{k}</div><div style={{ fontSize:15, fontWeight:900, color:'var(--tx)', fontFamily:'Nunito,sans-serif' }}>{v}</div></div>
          ))}
        </div></>
      )}

      {(r.diet_advice||r.instructions||r.follow_up) && (
        <><div className="sl">📋 Instructions</div>
        <div className="card">
          {r.diet_advice  && <IB ic="🥗" l="Diet"        t={r.diet_advice} />}
          {r.instructions && <IB ic="📋" l="Instructions" t={r.instructions} />}
          {r.follow_up    && <IB ic="📅" l="Follow-up"    t={r.follow_up} accent />}
        </div></>
      )}

      {(r.total_bill || r.bill_items?.length > 0) && (
        <><div className="sl">💸 Bill</div>
        <div className="card">
          {r.bill_items?.map((it,i) => <div key={i} className="vital-row"><div style={{ flex:1, fontSize:13, color:'var(--tx2)', fontWeight:600 }}>{it.name||`Item ${i+1}`}</div><div style={{ fontSize:14, fontWeight:800, color:'var(--tx)' }}>{it.amount||''}</div></div>)}
          {r.total_bill && <div style={{ display:'flex', justifyContent:'space-between', borderTop:'2px dashed rgba(124,58,237,.15)', paddingTop:10, marginTop:8 }}><span style={{ fontSize:14, fontWeight:800, color:'var(--tx)' }}>Total</span><span style={{ fontSize:20, fontWeight:900, color:'var(--violet)', fontFamily:'Nunito,sans-serif' }}>{r.total_bill}</span></div>}
        </div></>
      )}

      <div className="btn-row" style={{ marginTop:18 }}>
        <button className="btn btn-v" style={{ flex:1 }} onClick={() => dispatch({ type:'SET_TAB', v:'chat' })}>💬 Ask Cura</button>
        <button className="btn btn-t" style={{ flex:1 }} onClick={() => dispatch({ type:'SET_TAB', v:'tools' })}>🔍 Compare Prices</button>
      </div>
    </div>
  );
}

function IR({ ic, v, span, bold }) {
  return (
    <div style={{ gridColumn:span?'1/-1':undefined, display:'flex', gap:5, alignItems:'flex-start' }}>
      <span style={{ flexShrink:0 }}>{ic}</span>
      <span style={{ color:bold?'var(--tx)':'var(--tx2)', fontWeight:bold?800:600, lineHeight:1.4, fontSize:12 }}>{v}</span>
    </div>
  );
}

function IB({ ic, l, t, accent }) {
  return (
    <div style={{ display:'flex', gap:10, padding:'9px 0', borderBottom:'1.5px dashed rgba(124,58,237,.08)', lineHeight:1.65 }}>
      <span style={{ flexShrink:0, fontSize:16 }}>{ic}</span>
      <div>
        <div style={{ fontSize:10, fontWeight:900, color:accent?'var(--violet)':'var(--mu)', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:2, fontFamily:'Nunito,sans-serif' }}>{l}</div>
        <span style={{ fontSize:13, color:accent?'var(--violet)':'var(--tx2)', fontWeight:accent?700:600 }}>{t}</span>
      </div>
    </div>
  );
}
