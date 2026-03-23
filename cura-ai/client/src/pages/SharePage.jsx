import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { createShare, loadShare } from '../utils/api';

export default function SharePage({ toast }) {
  const { profile, dispatch } = useApp();
  const [code, setCode]   = useState('');
  const [input, setInput] = useState('');
  const [busy, setBusy]   = useState(false);

  async function share() {
    if (!profile.result) { toast.warn('Scan a document first!'); return; }
    setBusy(true);
    try { const {code:c}=await createShare(profile.result); setCode(c); toast.ok('✅ Code created!'); }
    catch(e) { toast.err(e.message); }
    finally { setBusy(false); }
  }

  async function load() {
    const c=input.trim().toUpperCase(); if (!c) return;
    setBusy(true);
    try {
      const {result}=await loadShare(c);
      dispatch({type:'SET_RESULT',v:result});
      dispatch({type:'SET_TAB',v:'scan'});
      toast.ok('✅ Loaded from code '+c);
    } catch(e) { toast.err(e.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="au">
      <div className="sl">🔗 Share Analysis</div>
      <div className="card" style={{marginBottom:14}}>
        <div style={{fontSize:13,color:'var(--tx2)',lineHeight:1.65,marginBottom:16,fontWeight:600}}>
          Generate a 6-letter code and share with your family or doctor. Codes expire in 48 hours.
        </div>
        {code ? (
          <>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,color:'var(--mu)',fontWeight:900,textAlign:'center',letterSpacing:2,textTransform:'uppercase',marginBottom:10,fontFamily:'Nunito,sans-serif'}}>Your Share Code</div>
              <div className="code-box">{code}</div>
            </div>
            <div className="btn-row">
              <button className="btn btn-g" style={{flex:1}} onClick={()=>{navigator.clipboard?.writeText(code);toast.ok('📋 Copied!');}}>📋 Copy Code</button>
              <button className="btn btn-g" style={{flex:1}} onClick={()=>{navigator.clipboard?.writeText(`${location.origin}?code=${code}`);toast.ok('🔗 Link copied!');}}>🔗 Copy Link</button>
            </div>
            <button className="btn btn-g btn-w" style={{marginTop:8}} onClick={()=>setCode('')}>Generate New Code</button>
          </>
        ) : (
          <button className="btn btn-fun btn-w" onClick={share} disabled={busy||!profile.result}>
            {busy?'⏳ Generating…':'🔗 Generate Share Code'}
          </button>
        )}
      </div>

      <div className="sl">📥 Load from Code</div>
      <div className="card">
        <div style={{fontSize:13,color:'var(--tx2)',lineHeight:1.65,marginBottom:14,fontWeight:600}}>Enter a code someone shared with you.</div>
        <input className="clay-input" type="text" value={input} onChange={e=>setInput(e.target.value.toUpperCase())} placeholder="e.g. AB12CD" maxLength={6} style={{textAlign:'center',letterSpacing:8,marginBottom:10}}/>
        <button className="btn btn-v btn-w" onClick={load} disabled={busy||input.length<4}>{busy?'⏳ Loading…':'📥 Load Analysis'}</button>
      </div>
    </div>
  );
}
