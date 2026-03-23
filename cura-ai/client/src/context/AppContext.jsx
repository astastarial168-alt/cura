import { createContext, useContext, useReducer, useEffect } from 'react';

const KEY = 'cura_v2';

const mkProf = (id, name, emoji) => ({
  id, name, emoji,
  result: null, reminders: {}, customTimes: {}, msgs: [], takenLog: {},
  savedDocs: [],   // ← saved prescriptions per profile
});

const INIT = {
  profiles:     [mkProf('me', 'Me', '🧑')],
  pid:          'me',
  theme:        'light',
  language:     'English',
  activeTab:    'scan',
  interactions: null,
};

function cur(s) { return s.profiles.find(p => p.id === s.pid) || s.profiles[0]; }

function reducer(s, a) {
  const upd = v => ({ ...s, profiles: s.profiles.map(p => p.id === s.pid ? { ...p, ...v } : p) });

  switch (a.type) {
    case 'SET_TAB':      return { ...s, activeTab: a.v };
    case 'SET_THEME':    return { ...s, theme: a.v };
    case 'SET_LANG':     return { ...s, language: a.v };
    case 'SET_INT':      return { ...s, interactions: a.v };
    case 'SET_PID':      return { ...s, pid: a.v, interactions: null };
    case 'ADD_PROF':     return { ...s, profiles: [...s.profiles, a.v], pid: a.v.id };
    case 'DEL_PROF': {
      if (s.profiles.length <= 1) return s;
      const ps  = s.profiles.filter(p => p.id !== a.v);
      return { ...s, profiles: ps, pid: ps[0].id };
    }

    case 'SET_RESULT': {
      const reminders = {}, customTimes = {};
      (a.v?.medicines || []).forEach(m => {
        reminders[m.name]   = false;
        customTimes[m.name] = [];
      });
      const msgs = [{ role: 'assistant', content: greeting(a.v) }];
      return upd({ result: a.v, reminders, customTimes, msgs });
    }

    case 'SAVE_DOC': {
      // Save current result to savedDocs
      const c = cur(s);
      if (!c.result) return s;
      const doc = {
        id:       Date.now(),
        savedAt:  new Date().toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }),
        label:    a.v?.label || '',
        docType:  c.result.document_type || 'document',
        patient:  c.result.patient_name  || '',
        date:     c.result.date          || '',
        medCount: (c.result.medicines || []).length,
        labCount: (c.result.lab_results || []).length,
        result:   c.result,
      };
      const existing = c.savedDocs || [];
      // Don't duplicate — check by result content hash (use date+patient)
      const key = `${doc.docType}-${doc.patient}-${doc.date}`;
      const alreadySaved = existing.some(d => `${d.docType}-${d.patient}-${d.date}` === key);
      if (alreadySaved) return s;
      return upd({ savedDocs: [doc, ...existing].slice(0, 30) });
    }

    case 'DEL_DOC': {
      const c = cur(s);
      return upd({ savedDocs: (c.savedDocs || []).filter(d => d.id !== a.v) });
    }

    case 'LOAD_DOC': {
      // Load a saved doc as current result
      const doc = cur(s).savedDocs?.find(d => d.id === a.v);
      if (!doc) return s;
      const reminders = {}, customTimes = {};
      (doc.result?.medicines || []).forEach(m => {
        reminders[m.name]   = false;
        customTimes[m.name] = [];
      });
      const msgs = [{ role: 'assistant', content: greeting(doc.result) }];
      return upd({ result: doc.result, reminders, customTimes, msgs });
    }

    case 'ADD_MSG':    return upd({ msgs: [...cur(s).msgs, a.v] });
    case 'SET_MSGS':   return upd({ msgs: a.v });
    case 'SET_REM':    return upd({ reminders: a.v });
    case 'SET_TIMES':  return upd({ customTimes: a.v });
    case 'SET_LOG':    return upd({ takenLog: a.v });
    case 'RESET':      return upd({ result: null, msgs: [], reminders: {}, customTimes: {} });
    default:           return s;
  }
}

function greeting(r) {
  if (!r) return '👋 Hi! Upload a prescription or lab report to get started.';
  const mc = (r.medicines || []).length;
  const lc = (r.lab_results || []).length;
  const ab = (r.lab_results || []).filter(l => ['high','low','critical'].includes(l.status)).length;
  let m = `✨ Analysis done! Found **${mc} medicine${mc !== 1 ? 's' : ''}**`;
  if (lc) m += ` and **${lc} lab result${lc !== 1 ? 's' : ''}**${ab ? ` — ⚠️ ${ab} need attention!` : ' — all normal ✅'}`;
  if (r.diagnosis) m += `\n\n📌 Diagnosis: **${r.diagnosis}**`;
  if (r.summary)   m += `\n\n${r.summary}`;
  m += '\n\nAsk me anything! 💬';
  return m;
}

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INIT, s => {
    try {
      const d = localStorage.getItem(KEY);
      if (d) return { ...s, ...JSON.parse(d), activeTab: 'scan' };
    } catch {}
    return s;
  });

  useEffect(() => {
    try {
      const { activeTab, ...save } = state;
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {}
  }, [state]);

  const profile = cur(state);
  return <Ctx.Provider value={{ state, dispatch, profile }}>{children}</Ctx.Provider>;
}

export const useApp = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
};
