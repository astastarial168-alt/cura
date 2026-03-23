import { useEffect, useRef, useCallback } from 'react';
import { localDate } from '../utils/imageUtils';

/* ── Audio ── */
let _ctx=null, _unlocked=false, _loop=null;
function getCtx() {
  if (!_ctx||_ctx.state==='closed') {
    try { _ctx=new(window.AudioContext||window.webkitAudioContext)(); } catch { return null; }
  }
  return _ctx;
}
function unlock() {
  if (_unlocked) return; const c=getCtx(); if (!c) return;
  if (c.state==='suspended') c.resume();
  try { const b=c.createBuffer(1,1,22050),s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); } catch {}
  _unlocked=true;
}
['click','touchstart','keydown'].forEach(e=>document.addEventListener(e,unlock,{once:true,passive:true}));

function beep() {
  const c=getCtx(); if(!c) return;
  const play=()=>{
    [[880,0,.45],[1047,.28,.45],[1319,.56,.55]].forEach(([f,d,l])=>{
      try {
        const n=c.currentTime,o=c.createOscillator(),g=c.createGain();
        o.connect(g); g.connect(c.destination);
        o.type='sine'; o.frequency.value=f;
        g.gain.setValueAtTime(0,n+d);
        g.gain.linearRampToValueAtTime(0.7,n+d+.05);
        g.gain.exponentialRampToValueAtTime(.001,n+d+l);
        o.start(n+d); o.stop(n+d+l+.06);
      } catch {}
    });
  };
  c.state==='suspended'?c.resume().then(play):play();
}

export function startAlarm() {
  stopAlarm(); beep();
  _loop=setInterval(beep,2600);
  setTimeout(stopAlarm,60000);
}
export function stopAlarm() {
  if(_loop){clearInterval(_loop);_loop=null;}
}

export function sendNotif(name, dosage) {
  if(!('Notification' in window)||Notification.permission!=='granted') return;
  try {
    const title='💊 Medicine Time!';
    const body=`Take ${name}${dosage?' — '+dosage:''}`;
    const opts={body,tag:'cura-'+name.replace(/\W/g,'_'),requireInteraction:true,renotify:true,vibrate:[500,200,500,200,800]};
    if(navigator.serviceWorker?.controller)
      navigator.serviceWorker.ready.then(r=>r.showNotification(title,opts)).catch(()=>{try{new Notification(title,opts);}catch{}});
    else try { const n=new Notification(title,opts); setTimeout(()=>{try{n.close();}catch{}},120000); } catch {}
  } catch {}
}

/* ── Scheduler ── */
export function useReminders({ result, reminders, customTimes, onFire }) {
  const fired  = useRef({});
  const timers = useRef([]);

  const check = useCallback(() => {
    if (!result?.medicines) return;
    const now    = new Date();
    const today  = localDate(now);
    const nowMin = now.getHours()*60+now.getMinutes();

    result.medicines.forEach(med => {
      if (!reminders[med.name]) return;
      // Use custom times if set, else parse from timing strings
      const times = customTimes?.[med.name] || [];
      const parsed = times.length > 0 ? times : (med.timing||[]).map(ts => {
        const m=ts.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
        if (!m) return null;
        let h=parseInt(m[1]); const min=parseInt(m[2]);
        if (m[3].toUpperCase()==='PM'&&h!==12) h+=12;
        if (m[3].toUpperCase()==='AM'&&h===12) h=0;
        return {h,min};
      }).filter(Boolean);

      parsed.forEach(t => {
        if (!t) return;
        const medMin=t.h*60+t.min;
        const diff=nowMin-medMin;
        if (diff>=0&&diff<=2) {
          const key=`${med.name}@${medMin}:${today}`;
          if (!fired.current[key]) {
            fired.current[key]=true;
            setTimeout(()=>delete fired.current[key],600000);
            onFire?.(med.name, med.dosage);
            sendNotif(med.name, med.dosage);
          }
        }
      });
    });
  }, [result, reminders, customTimes, onFire]);

  useEffect(() => {
    timers.current.forEach(clearInterval);
    fired.current={};
    if (!result?.medicines) return;
    const id=setInterval(check,30000);
    const t0=setTimeout(check,1000);
    timers.current=[id];
    return ()=>{ clearInterval(id); clearTimeout(t0); };
  }, [check]);
}
