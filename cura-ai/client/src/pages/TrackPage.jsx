import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { localDate } from '../utils/imageUtils';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function getLast14() {
  const t = new Date(); t.setHours(0,0,0,0);
  return Array.from({length:14},(_,i)=>{ const d=new Date(t); d.setDate(t.getDate()-(13-i)); return d; });
}

export default function TrackPage({ toast }) {
  const { profile, dispatch } = useApp();
  const [showHistory, setShowHistory] = useState(false);
  const meds = (profile.result?.medicines||[]).filter(m=>m.name);
  const today = new Date(); today.setHours(0,0,0,0);
  const todayKey = localDate(today);
  const days = getLast14();

  if (!profile.result) return (
    <div className="empty au">
      <span className="empty-ico">📅</span>
      <div className="empty-title">Track Your Medicines</div>
      <div className="empty-sub">Scan a prescription to start tracking which medicines you take each day. Build a healthy streak! 🔥</div>
    </div>
  );

  function toggle(medName, dk) {
    const log = { ...profile.takenLog };
    if (!log[dk]) log[dk] = {};
    log[dk] = { ...log[dk], [medName]: !log[dk][medName] };
    dispatch({ type:'SET_LOG', v:log });
  }

  function streak() {
    let s=0; const d=new Date(today);
    for (let i=0;i<60;i++) {
      const dk=localDate(d);
      if (!meds.every(m=>profile.takenLog[dk]?.[m.name])) break;
      s++; d.setDate(d.getDate()-1);
    }
    return s;
  }

  const str = streak();
  const todayMeds = meds.filter(m=>profile.reminders[m.name]);
  const takenToday = todayMeds.filter(m=>profile.takenLog[todayKey]?.[m.name]).length;
  const allMeds = meds; // show all meds for today, not just reminded ones
  const takenAll = allMeds.filter(m=>profile.takenLog[todayKey]?.[m.name]).length;
  const pct = allMeds.length ? Math.round(takenAll/allMeds.length*100) : 0;

  return (
    <div className="au">
      {/* Streak */}
      {str>0&&(
        <div className="card card-t api" style={{display:'flex',alignItems:'center',gap:14,marginBottom:14}}>
          <span style={{fontSize:44,animation:'bounce .8s ease infinite'}}>{str>=7?'🔥':str>=3?'⚡':'✨'}</span>
          <div>
            <div style={{fontSize:22,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--teal)'}}>{str}-day streak!</div>
            <div style={{fontSize:12,color:'var(--mu)',marginTop:2,fontWeight:600}}>
              {str>=14?'🏆 Champion! Incredible consistency!':str>=7?'🎉 Amazing! Keep it up!':str>=3?'👍 Great momentum!':'🌟 Good start!'}
            </div>
          </div>
        </div>
      )}

      {/* TODAY — main focus */}
      <div className="sl">📅 Today's Medicines</div>

      {allMeds.length>0&&(
        <div className="card" style={{marginBottom:14}}>
          {/* Progress */}
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
            <div style={{fontSize:14,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)'}}>{takenAll}/{allMeds.length} medicines taken</div>
            <span className={`chip ${pct===100?'chip-g':pct>50?'chip-o':'chip-r'}`}>{pct===100?'✅ All done!':pct>0?`${pct}%`:'Not started'}</span>
          </div>
          <div className="prog-bar"><div className="prog-fill" style={{width:`${pct}%`}}/></div>

          {/* Medicine buttons */}
          <div className="cal-today-grid" style={{marginTop:14}}>
            {allMeds.map((m,i)=>{
              const taken = !!profile.takenLog[todayKey]?.[m.name];
              return (
                <div key={i} className={`ctd-card ${taken?'taken':'missed'}`} style={{animationDelay:`${i*.04}s`}} onClick={()=>{toggle(m.name,todayKey); toast(taken?`↩ Undid ${m.name}`:`✅ ${m.name} marked taken`);}}>
                  <div className={`ctd-emo ${taken?'taken':'missed'}`}>{taken?'✅':'💊'}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)'}}>{m.name}</div>
                    <div style={{fontSize:11,color:'var(--mu)',marginTop:2,fontWeight:600}}>{[m.dosage,m.frequency].filter(Boolean).join(' · ')}</div>
                  </div>
                  <div style={{fontSize:11,fontWeight:800,color:taken?'var(--teal)':'var(--mu)',fontFamily:'Nunito,sans-serif'}}>{taken?'DONE':'TAP'}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* History toggle */}
      <button
        className={`btn btn-w ${showHistory?'btn-v':'btn-g'}`}
        style={{marginBottom:14}}
        onClick={()=>setShowHistory(!showHistory)}>
        {showHistory?'🔼 Hide 14-Day History':'📊 View 14-Day History'}
      </button>

      {/* 14-day history grid */}
      {showHistory&&meds.length>0&&(
        <div className="card azi" style={{overflowX:'auto',padding:'14px 12px'}}>
          <div style={{fontSize:12,fontWeight:800,color:'var(--violet)',marginBottom:10,fontFamily:'Nunito,sans-serif'}}>📊 14-Day Adherence</div>
          <table className="hist-table">
            <thead>
              <tr>
                <th style={{fontSize:9,color:'var(--mu)',textAlign:'left',padding:'0 6px 6px',fontWeight:900,minWidth:78,fontFamily:'Nunito,sans-serif'}}>Medicine</th>
                {days.map((d,i)=>{
                  const isT=localDate(d)===todayKey;
                  return (
                    <th key={i} className={`hist-th${isT?' today-col':''}`}>
                      <div>{DAYS[d.getDay()]}</div>
                      <div style={{fontSize:isT?13:11,fontWeight:isT?900:700}}>{d.getDate()}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {meds.map((med,mi)=>(
                <tr key={mi} style={{borderTop:'1px solid rgba(124,58,237,.07)'}}>
                  <td style={{fontSize:10,color:'var(--tx2)',padding:'5px 6px',fontWeight:800,maxWidth:78,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontFamily:'Nunito,sans-serif'}} title={med.name}>
                    {med.name.length>10?med.name.slice(0,10)+'…':med.name}
                  </td>
                  {days.map((d,di)=>{
                    const dk=localDate(d);
                    const isFut=d>today;
                    const taken=!!profile.takenLog[dk]?.[med.name];
                    const isT=dk===todayKey;
                    return (
                      <td key={di} style={{textAlign:'center',padding:'3px 2px'}}>
                        <div className={`cald ${isFut?'future':taken?'taken':'missed'}`}
                          onClick={()=>!isFut&&toggle(med.name,dk)}
                          style={{outline:isT?'2.5px solid var(--violet)':'none',outlineOffset:2}}>
                          {taken&&<span style={{color:'#fff',fontSize:10}}>✓</span>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{fontSize:10,color:'var(--mu)',textAlign:'center',padding:'8px 0 0',fontWeight:600}}>Tap circle to mark taken · Tap ✓ to undo</div>
        </div>
      )}
    </div>
  );
}
