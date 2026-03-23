export default function Toast({ toasts }) {
  if (!toasts.length) return null;
  const icon = {ok:'✅',err:'❌',warn:'⚠️',info:'💬'};
  return (
    <div className="toasts">
      {toasts.map(t=>(
        <div key={t.id} className={`t-item ${t.type}`}>
          <span style={{fontSize:18}}>{icon[t.type]||'💬'}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
