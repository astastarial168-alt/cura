import { useState } from 'react';
import { useApp } from '../context/AppContext';
const CATS = {Antibiotic:'chip-v',Painkiller:'chip-p',Antacid:'chip-t',Vitamin:'chip-t',Steroid:'chip-o',Antihistamine:'chip-p',Antidiabetic:'chip-t',default:'chip-v'};
export default function MedCard({ med, idx }) {
  const { profile, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const on = !!profile.reminders[med.name];
  const cc = CATS[med.category]||CATS.default;
  const hasExp = med.how_it_works||med.common_side_effects?.length||med.avoid_with;
  return (
    <div className="mcard au" style={{animationDelay:`${idx*.05}s`}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:10}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:7,flexWrap:'wrap'}}>
            <span className="mc-name">{med.name}</span>
            {med.confidence==='low'&&<span className="chip chip-o" style={{fontSize:9}}>⚠️ Low confidence</span>}
          </div>
          {med.generic_name&&<div className="mc-gen">Generic: {med.generic_name}</div>}
          {med.raw_text&&med.raw_text!==med.name&&<div style={{fontSize:10,color:'var(--mu)',marginTop:2,fontStyle:'italic'}}>Written: "{med.raw_text}"</div>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
          {med.category&&<span className={`chip ${cc}`} style={{fontSize:10}}>{med.category}</span>}
          <label className="tog">
            <input type="checkbox" checked={on} onChange={()=>dispatch({type:'SET_REM',v:{...profile.reminders,[med.name]:!on}})}/>
            <span className="tog-sl"/>
          </label>
        </div>
      </div>

      {med.purpose&&(
        <div className="info-box" style={{marginTop:8,borderLeft:'3px solid var(--teal)',paddingLeft:10}}>
          <span style={{color:'var(--teal)',fontWeight:800}}>📌 Treats: </span>{med.purpose}
        </div>
      )}

      <div className="mc-grid">
        {med.dosage&&<Cell l="Dosage" v={med.dosage}/>}
        {med.frequency&&<Cell l="Frequency" v={med.frequency}/>}
        {med.duration&&<Cell l="Duration" v={med.duration}/>}
        {med.form&&<Cell l="Form" v={med.form}/>}
        {med.with_food!=null&&<Cell l="With Food" v={med.with_food?'✅ Yes':'❌ No'}/>}
      </div>

      {med.timing?.length>0&&(
        <div className="timing-row">{med.timing.map((t,i)=><span key={i} className="timing-chip">⏰ {t}</span>)}</div>
      )}
      {med.instructions&&<div className="info-box">📋 {med.instructions}</div>}
      {med.avoid_with&&<div className="info-box" style={{borderLeft:'3px solid var(--orange)',color:'var(--orange)'}}>🚫 Avoid: {med.avoid_with}</div>}
      {med.warnings?.length>0&&<div className="warn-strip">⚠️ {med.warnings.join(' · ')}</div>}

      {hasExp&&(
        <>
          <button className="exp-toggle" onClick={()=>setOpen(!open)}
            style={{background:open?'rgba(124,58,237,.10)':'var(--surf2)',color:open?'var(--violet)':'var(--mu)'}}>
            {open?'🔼 Less info':'🔽 How it works · Side effects · Tips'}
          </button>
          {open&&(
            <div style={{marginTop:8,display:'flex',flexDirection:'column',gap:6,animation:'fadeUp .3s ease both'}}>
              {med.how_it_works&&(
                <div className="exp-row" style={{background:'rgba(20,184,166,.08)'}}>
                  <div className="exp-lbl" style={{color:'var(--teal)'}}>⚙️ How it works</div>
                  <div style={{fontSize:12,color:'var(--tx2)',fontWeight:600,lineHeight:1.6}}>{med.how_it_works}</div>
                </div>
              )}
              {med.common_side_effects?.length>0&&(
                <div className="exp-row" style={{background:'rgba(236,72,153,.07)'}}>
                  <div className="exp-lbl" style={{color:'var(--pink)'}}>⚠️ Side effects</div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:4}}>
                    {med.common_side_effects.map((s,i)=>(
                      <span key={i} style={{fontSize:11,background:'rgba(236,72,153,.12)',color:'var(--pink)',padding:'3px 9px',borderRadius:99,fontWeight:700}}>{s}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="exp-row" style={{background:'rgba(124,58,237,.07)'}}>
                <div className="exp-lbl" style={{color:'var(--violet)'}}>💡 Patient tip</div>
                <div style={{fontSize:12,color:'var(--tx2)',fontWeight:600,lineHeight:1.6}}>
                  {med.with_food===true?'Always take after food to avoid stomach irritation.':med.with_food===false?'Best on empty stomach for better absorption.':'Complete the full course even if you feel better.'}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
function Cell({l,v}){return(<div className="mc-cell"><div className="mc-lbl">{l}</div><div className="mc-val">{v}</div></div>);}
