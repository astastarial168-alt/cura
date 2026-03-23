import { useState } from 'react';
import { useApp } from '../context/AppContext';
const EMOJIS=['🧑','👨','👩','🧓','👴','👵','🧒','👦','👧','👨‍⚕️','👩‍⚕️','🫀'];
export default function ProfilesPage({ toast }) {
  const { state, profile, dispatch } = useApp();
  const [adding, setAdding] = useState(false);
  const [name, setName]     = useState('');
  const [emoji, setEmoji]   = useState('🧑');
  function add() {
    if (!name.trim()) { toast.warn('Enter a name'); return; }
    const id='p_'+Date.now();
    dispatch({type:'ADD_PROF',v:{id,name:name.trim(),emoji,result:null,reminders:{},customTimes:{},msgs:[],takenLog:{}}});
    dispatch({type:'SET_TAB',v:'scan'});
    setAdding(false); setName(''); setEmoji('🧑');
    toast.ok(`✅ "${name}" added!`);
  }
  return (
    <div className="au">
      <div className="sl">👥 Family Profiles</div>
      <div style={{fontSize:13,color:'var(--mu)',marginBottom:14,lineHeight:1.65,fontWeight:600}}>Each profile stores separate prescriptions, reminders, and history.</div>
      {state.profiles.map(p=>(
        <div key={p.id} className={`prof-card${p.id===state.pid?' active':''}`}
          onClick={()=>{dispatch({type:'SET_PID',v:p.id});dispatch({type:'SET_TAB',v:'scan'});}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:50,height:50,borderRadius:18,background:p.id===state.pid?'linear-gradient(135deg,#7C3AED,#EC4899)':'var(--surf2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,boxShadow:p.id===state.pid?'var(--s-violet)':'var(--ssm)',flexShrink:0}}>
              {p.emoji}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:15,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)'}}>{p.name}</div>
              <div style={{fontSize:12,color:'var(--mu)',marginTop:2,fontWeight:600}}>
                {p.result?`${(p.result.document_type||'doc').replace(/_/g,' ')} · ${p.result.patient_name||''}`:'No scan yet'}
              </div>
              {p.result?.medicines?.length>0&&<div style={{fontSize:11,color:'var(--teal)',marginTop:2,fontWeight:700}}>💊 {p.result.medicines.length} medicines · {Object.values(p.reminders||{}).filter(Boolean).length} reminders</div>}
            </div>
            {p.id===state.pid&&<span className="chip chip-v" style={{fontSize:10}}>Active</span>}
          </div>
        </div>
      ))}
      {adding ? (
        <div className="card card-v api">
          <div style={{fontSize:14,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)',marginBottom:14}}>New Profile</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14}}>
            {EMOJIS.map(e=>(
              <button key={e} onClick={()=>setEmoji(e)}
                style={{width:42,height:42,borderRadius:14,border:'none',fontSize:24,cursor:'pointer',background:emoji===e?'linear-gradient(135deg,#7C3AED,#EC4899)':'var(--surf2)',boxShadow:emoji===e?'var(--s-violet)':'var(--ssm)',transition:'all .2s'}}>
                {e}
              </button>
            ))}
          </div>
          <input className="clay-input" type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Name (e.g. Dad, Mum, Self)" style={{marginBottom:12}} onKeyDown={e=>e.key==='Enter'&&add()}/>
          <div className="btn-row">
            <button className="btn btn-v" style={{flex:1}} onClick={add}>✅ Add</button>
            <button className="btn btn-g" onClick={()=>{setAdding(false);setName('');}}>Cancel</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-g btn-w" style={{marginTop:4}} onClick={()=>setAdding(true)}>+ Add Family Member</button>
      )}
    </div>
  );
}
