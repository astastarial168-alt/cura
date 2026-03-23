import { useApp } from '../context/AppContext';
const TABS = [
  { id:'scan',    ic:'🔬', lbl:'Scan'    },
  { id:'chat',    ic:'💬', lbl:'Chat'    },
  { id:'history', ic:'📂', lbl:'History' },
  { id:'remind',  ic:'⏰', lbl:'Remind'  },
  { id:'track',   ic:'📅', lbl:'Track'   },
  { id:'tools',   ic:'✨', lbl:'Tools'   },
];
export default function TabBar() {
  const { state, dispatch, profile } = useApp();
  const saved = profile.savedDocs?.length || 0;
  const remOn = Object.values(profile.reminders || {}).some(Boolean);
  return (
    <nav className="tabbar">
      {TABS.map(t => (
        <button key={t.id} className={`tab${state.activeTab===t.id?' active':''}`}
          onClick={() => dispatch({ type:'SET_TAB', v:t.id })}>
          <span className="tab-ic">{t.ic}</span>
          <span>{t.lbl}</span>
          {t.id==='history' && saved > 0 && <span className="tab-dot"/>}
          {t.id==='remind'  && remOn     && <span className="tab-dot"/>}
        </button>
      ))}
    </nav>
  );
}
