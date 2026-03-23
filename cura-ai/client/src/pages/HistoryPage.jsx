import { useState } from 'react';
import { useApp } from '../context/AppContext';

const DOC_ICONS = { lab_report:'🧪', blood_test:'🩸', medical_bill:'💸', discharge_summary:'🏥', prescription:'📋', radiology:'🫀' };
const DOC_COLORS = { lab_report:'var(--teal)', blood_test:'var(--red)', medical_bill:'var(--orange)', discharge_summary:'var(--violet)', prescription:'var(--violet)', radiology:'var(--pink)' };

export default function HistoryPage({ toast }) {
  const { profile, dispatch } = useApp();
  const [confirm, setConfirm] = useState(null);
  const docs = profile.savedDocs || [];

  function loadDoc(id) {
    dispatch({ type:'LOAD_DOC', v:id });
    dispatch({ type:'SET_TAB', v:'scan' });
    toast.ok('📂 Loaded!');
  }

  function deleteDoc(id) {
    dispatch({ type:'DEL_DOC', v:id });
    setConfirm(null);
    toast('🗑️ Deleted');
  }

  if (docs.length === 0) return (
    <div className="empty au">
      <span className="empty-ico">📂</span>
      <div className="empty-title">No Saved Scans Yet</div>
      <div className="empty-sub">
        After scanning a prescription or lab report, tap <strong>💾 Save to History</strong> to keep it here for future reference.
      </div>
    </div>
  );

  return (
    <div className="au">
      <div className="sl">📂 Saved Scans ({docs.length})</div>
      <div style={{ fontSize:12, color:'var(--mu)', marginBottom:14, fontWeight:600 }}>
        Tap any scan to reload it. Your data is saved on this device.
      </div>

      {docs.map(doc => (
        <div key={doc.id} className="card" style={{ marginBottom:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            {/* Icon */}
            <div style={{
              width:50, height:50, borderRadius:17, flexShrink:0,
              background:`linear-gradient(135deg,${DOC_COLORS[doc.docType]||'var(--violet)'},${doc.docType==='lab_report'?'#2DD4BF':'#EC4899'})`,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:24, boxShadow:'var(--s-violet)',
            }}>
              {DOC_ICONS[doc.docType] || '📄'}
            </div>

            {/* Info */}
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:14, fontWeight:900, color:'var(--tx)', fontFamily:'Nunito,sans-serif', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                {doc.label || (doc.docType||'document').replace(/_/g,' ')}
              </div>
              {doc.patient && (
                <div style={{ fontSize:12, color:'var(--tx2)', marginTop:2, fontWeight:600 }}>👤 {doc.patient}</div>
              )}
              <div style={{ fontSize:11, color:'var(--mu)', marginTop:2, fontWeight:600, display:'flex', gap:10, flexWrap:'wrap' }}>
                <span>📅 {doc.savedAt}</span>
                {doc.medCount > 0 && <span>💊 {doc.medCount} med{doc.medCount>1?'s':''}</span>}
                {doc.labCount > 0 && <span>🧪 {doc.labCount} test{doc.labCount>1?'s':''}</span>}
                {doc.date && <span>🗓️ {doc.date}</span>}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display:'flex', flexDirection:'column', gap:6, flexShrink:0 }}>
              <button className="btn btn-v btn-sm" style={{ padding:'8px 14px', fontSize:12 }}
                onClick={() => loadDoc(doc.id)}>
                📂 Open
              </button>
              <button className="btn btn-r btn-sm" style={{ padding:'6px 14px', fontSize:11 }}
                onClick={() => setConfirm(doc.id)}>
                🗑️
              </button>
            </div>
          </div>

          {/* Delete confirmation */}
          {confirm === doc.id && (
            <div className="card-r" style={{ marginTop:10, borderRadius:12, padding:'12px 14px' }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--red)', marginBottom:10 }}>Delete this scan?</div>
              <div className="btn-row">
                <button className="btn btn-r" style={{ flex:1, fontSize:13 }} onClick={() => deleteDoc(doc.id)}>Yes, delete</button>
                <button className="btn btn-g" style={{ flex:1, fontSize:13 }} onClick={() => setConfirm(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      ))}

      <div style={{ fontSize:11, color:'var(--mu)', textAlign:'center', padding:'8px 0', lineHeight:1.9, fontWeight:600 }}>
        📱 Data saved on this device only.<br/>
        Use Share tab to send to another device.
      </div>
    </div>
  );
}
