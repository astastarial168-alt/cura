import { useState } from 'react';
export default function LabCard({ lab, idx }) {
  const st = lab.status?.toLowerCase()||'normal';
  const isAbnormal = ['high','low','critical'].includes(st);
  const [open, setOpen] = useState(isAbnormal);
  const badge = {low:'🔵 Low',high:'🔴 High',critical:'🚨 Critical',borderline:'⚠️ Borderline',normal:'✅ Normal'}[st]||'✅ Normal';
  const bc    = {low:'lb-low',high:'lb-high',critical:'lb-critical',borderline:'lb-borderline',normal:'lb-normal'}[st]||'lb-normal';
  const uc    = {urgent:'var(--red)',watch:'var(--orange)',routine:'var(--teal)'}[lab.urgency]||'var(--mu)';
  const hasExp = lab.what_it_measures||lab.interpretation||lab.what_to_do;
  return (
    <div className={`lcard ${st} au`} style={{animationDelay:`${idx*.04}s`}}>
      <div className="lcard-top">
        <div style={{flex:1}}>
          <div style={{fontSize:14,fontWeight:800,fontFamily:'Nunito,sans-serif',color:'var(--tx)'}}>{lab.test_name}</div>
          {lab.normal_range&&<div style={{fontSize:11,color:'var(--mu)',marginTop:2,fontWeight:600}}>Normal: {lab.normal_range}</div>}
          {lab.urgency&&lab.urgency!=='routine'&&(
            <div style={{fontSize:11,fontWeight:800,color:uc,marginTop:3,fontFamily:'Nunito,sans-serif'}}>
              {lab.urgency==='urgent'?'🚨 See doctor soon':'👁 Monitor closely'}
            </div>
          )}
        </div>
        <div style={{textAlign:'right',flexShrink:0,marginLeft:12}}>
          <div style={{fontSize:20,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)',lineHeight:1.1}}>
            {lab.value} <span style={{fontSize:12,fontWeight:600,color:'var(--mu)'}}>{lab.unit}</span>
          </div>
          <span className={`lb ${bc}`}>{badge}</span>
        </div>
      </div>
      {hasExp&&(
        <>
          <div style={{padding:'0 15px 10px'}}>
            <button onClick={()=>setOpen(!open)}
              style={{width:'100%',padding:'7px 12px',borderRadius:10,border:'none',cursor:'pointer',fontFamily:'Nunito,sans-serif',fontSize:11,fontWeight:800,transition:'all .2s',display:'flex',alignItems:'center',justifyContent:'center',gap:5,background:open?'rgba(124,58,237,.10)':'rgba(124,58,237,.05)',color:open?'var(--violet)':'var(--mu)'}}>
              {open?'🔼 Hide':'🔽 What does this mean?'}
            </button>
          </div>
          {open&&(
            <div className="lcard-exp" style={{animation:'fadeUp .3s ease both'}}>
              {lab.what_it_measures&&(
                <div className="ler" style={{background:'rgba(20,184,166,.09)'}}>
                  <div className="ler-lbl" style={{color:'var(--teal)'}}>🔬 What this test checks</div>
                  <div className="ler-val">{lab.what_it_measures}</div>
                </div>
              )}
              {lab.interpretation&&(
                <div className="ler" style={{background:'rgba(124,58,237,.08)'}}>
                  <div className="ler-lbl" style={{color:'var(--violet)'}}>📊 What your result means</div>
                  <div className="ler-val">{lab.interpretation}</div>
                </div>
              )}
              {lab.what_to_do&&(
                <div className="ler" style={{background:isAbnormal?'rgba(239,68,68,.08)':'rgba(34,197,94,.07)'}}>
                  <div className="ler-lbl" style={{color:isAbnormal?'var(--red)':'var(--green)'}}>
                    {isAbnormal?'⚠️ Recommended action':'✅ What to do'}
                  </div>
                  <div className="ler-val">{lab.what_to_do}</div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
