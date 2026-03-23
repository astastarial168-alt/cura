import { useState, useEffect } from 'react';
import { AppProvider, useApp }  from './context/AppContext';
import { useToast }             from './hooks/useToast';
import { useReminders, startAlarm } from './hooks/useReminders';
import { loadShare }            from './utils/api';

import Toast        from './components/Toast';
import Header       from './components/Header';
import TabBar       from './components/TabBar';

import ScanPage     from './pages/ScanPage';
import ChatPage     from './pages/ChatPage';
import HistoryPage  from './pages/HistoryPage';
import RemindPage   from './pages/RemindPage';
import TrackPage    from './pages/TrackPage';
import ToolsPage    from './pages/ToolsPage';
import SharePage    from './pages/SharePage';
import ProfilesPage from './pages/ProfilesPage';

function MedAlert({ alerts, onDismiss }) {
  if (!alerts.length) return null;
  return (
    <div style={{ position:'fixed', top:72, left:'50%', transform:'translateX(-50%)', zIndex:9998, width:'calc(100% - 28px)', maxWidth:460, display:'flex', flexDirection:'column', gap:10, pointerEvents:'none' }}>
      {alerts.map(a => (
        <div key={a.id} className="api" style={{ background:'linear-gradient(135deg,#7C3AED,#EC4899)', borderRadius:20, padding:'16px 18px', boxShadow:'var(--s-violet)', pointerEvents:'all', display:'flex', alignItems:'center', gap:14 }}>
          <span style={{ fontSize:32, animation:'heartbeat 1.5s infinite' }}>💊</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:15, fontWeight:900, color:'#fff', fontFamily:'Nunito,sans-serif' }}>Medicine Time! ⏰</div>
            <div style={{ fontSize:13, color:'rgba(255,255,255,.90)', marginTop:2, fontWeight:600 }}>{a.name}{a.dosage ? ' — '+a.dosage : ''}</div>
          </div>
          <button onClick={() => onDismiss(a.id)} style={{ background:'rgba(255,255,255,.22)', border:'none', borderRadius:12, padding:'8px 14px', color:'#fff', fontWeight:900, fontSize:12, cursor:'pointer', fontFamily:'Nunito,sans-serif' }}>
            ✅ Done
          </button>
        </div>
      ))}
    </div>
  );
}

function Shell() {
  const { state, dispatch, profile } = useApp();
  const { toasts, toast, ok, err, warn } = useToast();
  const T = { toast, ok, err, warn };
  const [alerts, setAlerts] = useState([]);

  useReminders({
    result:      profile.result,
    reminders:   profile.reminders,
    customTimes: profile.customTimes,
    onFire(name, dosage) {
      const id = Date.now();
      setAlerts(a => [...a.slice(-2), { id, name, dosage }]);
      startAlarm();
      warn(`💊 Time to take ${name}${dosage ? ' — '+dosage : ''}!`, 10000);
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code   = params.get('code');
    if (!code) return;
    loadShare(code)
      .then(({ result }) => {
        dispatch({ type:'SET_RESULT', v:result });
        ok('✅ Loaded from shared link!');
        window.history.replaceState({}, '', '/');
      })
      .catch(() => err('❌ Invalid or expired share code'));
  }, []);

  const PAGES = {
    scan:     <ScanPage     toast={T} />,
    chat:     <ChatPage     toast={T} />,
    history:  <HistoryPage  toast={T} />,
    remind:   <RemindPage   toast={T} />,
    track:    <TrackPage    toast={T} />,
    tools:    <ToolsPage    toast={T} />,
    share:    <SharePage    toast={T} />,
    profiles: <ProfilesPage toast={T} />,
  };

  return (
    <div className="shell">
      <Toast toasts={toasts} />
      <MedAlert alerts={alerts} onDismiss={id => setAlerts(a => a.filter(x => x.id !== id))} />
      <Header />
      <main className="page" style={{ paddingBottom:8 }}>
        {PAGES[state.activeTab] || PAGES.scan}
      </main>
      <TabBar />
    </div>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
