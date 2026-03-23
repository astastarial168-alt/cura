import { useState, useCallback } from 'react';
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type='info', ms=3500) => {
    const id = Date.now()+Math.random();
    setToasts(t=>[...t,{id,msg,type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)), ms);
  }, []);
  return {
    toasts,
    toast: (m,ms)=>add(m,'info',ms),
    ok:    (m,ms)=>add(m,'ok',ms),
    err:   (m,ms)=>add(m,'err',ms),
    warn:  (m,ms)=>add(m,'warn',ms),
  };
}
