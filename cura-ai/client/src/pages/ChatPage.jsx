import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { sendChat } from '../utils/api';

const SUGS=['What does this medicine do?','Explain my abnormal results','Any drug interactions?','What side effects to watch?','Best diet for my condition?','Questions to ask my doctor?','Simplify my diagnosis','How to take these correctly?'];

function fmt(text) {
  if (!text) return text;
  return text.split('\n').map((line,i,arr)=>{
    const parts=line.split(/(\*\*[^*]+\*\*)/g);
    return <span key={i}>{parts.map((p,j)=>p.startsWith('**')&&p.endsWith('**')?<strong key={j}>{p.slice(2,-2)}</strong>:p)}{i<arr.length-1&&<br/>}</span>;
  });
}

export default function ChatPage({ toast }) {
  const { profile, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(), taRef = useRef();

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}); }, [profile.msgs,busy]);

  async function send(text) {
    const msg=(text||input).trim();
    if (!msg||busy) return;
    setInput(''); if(taRef.current) taRef.current.style.height='auto';
    const userMsg={role:'user',content:msg};
    dispatch({type:'ADD_MSG',v:userMsg});
    setBusy(true);
    try {
      const {reply} = await sendChat([...profile.msgs,userMsg], profile.result);
      dispatch({type:'ADD_MSG',v:{role:'assistant',content:reply}});
    } catch(e) {
      dispatch({type:'ADD_MSG',v:{role:'assistant',content:'❌ '+e.message}});
    } finally { setBusy(false); }
  }

  if (!profile.result&&!profile.msgs.length) return (
    <div className="empty au">
      <span className="empty-ico">🩺</span>
      <div className="empty-title">Ask Cura Anything!</div>
      <div className="empty-sub">Scan a prescription or lab report first. Then ask about medicines, side effects, lab results, diet advice, or what questions to ask your doctor.</div>
    </div>
  );

  return (
    <div className="chat-wrap">
      <div className="chat-msgs page" style={{paddingBottom:16}}>
        {profile.msgs.map((m,i)=>(
          <div key={i} className={`msg-row${m.role==='user'?' u':''} au`} style={{animationDelay:`${Math.min(i,4)*.04}s`}}>
            <div className="msg-av">{m.role==='user'?'👤':'🩺'}</div>
            <div className={`msg-bub${m.role==='user'?' u':' ai'}`}>{fmt(m.content)}</div>
          </div>
        ))}
        {busy&&(
          <div className="msg-row au">
            <div className="msg-av">🩺</div>
            <div className="msg-bub ai" style={{padding:'14px 18px'}}><div className="typing"><span/><span/><span/></div></div>
          </div>
        )}
        {profile.msgs.length===1&&!busy&&(
          <div className="sug-row au">
            {SUGS.map(s=><button key={s} className="sug-chip" onClick={()=>send(s)}>{s}</button>)}
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div className="chat-bar">
        <textarea ref={taRef} className="chat-ta" value={input}
          placeholder="Ask anything about your health documents…" rows={1}
          onChange={e=>{setInput(e.target.value);e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,130)+'px';}}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}}/>
        <button className="btn btn-v btn-sm" style={{alignSelf:'flex-end',padding:'12px 18px'}} onClick={()=>send()} disabled={!input.trim()||busy}>➤</button>
      </div>
    </div>
  );
}
