import { useApp } from '../context/AppContext';
export default function Header() {
  const { state, dispatch, profile } = useApp();
  return (
    <header className="hdr">
      <div className="hdr-logo">🩺</div>
      <div>
        <div className="hdr-title">Cura AI</div>
        <div className="hdr-sub">Smart Health Assistant ✨</div>
      </div>
      <div className="hdr-acts">
        <button className="ibtn" title="Family profiles" onClick={()=>dispatch({type:'SET_TAB',v:'profiles'})}
          style={{width:'auto',padding:'0 12px',gap:6,fontSize:13,fontWeight:800,color:'var(--tx2)',fontFamily:'Nunito,sans-serif'}}>
          <span style={{fontSize:16}}>{profile.emoji}</span>
          <span style={{maxWidth:65,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{profile.name}</span>
        </button>
        <button className="ibtn" title="Toggle theme" onClick={()=>dispatch({type:'SET_THEME',v:state.theme==='dark'?'light':'dark'})}>
          {state.theme==='dark'?'☀️':'🌙'}
        </button>
      </div>
    </header>
  );
}
