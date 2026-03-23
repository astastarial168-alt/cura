import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { startAlarm, sendNotif } from '../hooks/useReminders';

export default function RemindPage({ toast }) {
  const { profile, dispatch } = useApp();
  const [perm, setPerm] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const meds = profile.result?.medicines || [];

  async function reqPerm() {
    if (typeof Notification === 'undefined') { toast.err('Not supported — use Chrome'); return; }
    if (perm === 'granted') {
      sendNotif('Test Medicine', '500mg');
      startAlarm();
      toast.ok('🔔 Test alert + sound sent!');
      return;
    }
    try {
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p === 'granted') {
        toast.ok('✅ Notifications enabled!');
        setTimeout(() => sendNotif('Cura AI', 'Medicine reminders are now active! 🎉'), 600);
      } else {
        toast.err('Blocked — enable in browser/phone settings');
      }
    } catch(e) {
      toast.err('Could not request notification permission');
    }
  }

  // Simple, reliable toggle
  function toggleReminder(medName) {
    const current = !!profile.reminders[medName];
    const updated = { ...profile.reminders, [medName]: !current };
    dispatch({ type: 'SET_REM', v: updated });
    toast(!current ? `✅ Reminder ON for ${medName}` : `🔕 Reminder OFF for ${medName}`);
    // Auto-request notification permission when turning ON
    if (!current && perm !== 'granted') {
      reqPerm();
    }
  }

  function setTime(medName, slotIdx, timeValue) {
    // timeValue is "HH:MM" from input[type=time]
    const [h, min] = timeValue.split(':').map(Number);
    const ct = JSON.parse(JSON.stringify(profile.customTimes || {}));
    if (!ct[medName]) ct[medName] = [];
    while (ct[medName].length <= slotIdx) ct[medName].push({ h: 8, min: 0 });
    ct[medName][slotIdx] = { h, min };
    dispatch({ type: 'SET_TIMES', v: ct });
  }

  function getTimeVal(medName, slotIdx) {
    const ct = profile.customTimes?.[medName]?.[slotIdx];
    if (ct) return `${String(ct.h).padStart(2,'0')}:${String(ct.min).padStart(2,'0')}`;
    // Default times based on slot
    const defaults = ['08:00', '13:00', '20:00', '22:00'];
    return defaults[slotIdx] || '08:00';
  }

  function getSlotCount(med) {
    const freq = (med.frequency || '').toLowerCase();
    if (freq.includes('four') || freq.includes('qid') || freq === '4') return 4;
    if (freq.includes('thrice') || freq.includes('tds') || freq.includes('tid') || freq.includes('three')) return 3;
    if (freq.includes('twice') || freq.includes('bd') || freq.includes('bid') || freq.includes('two')) return 2;
    if (med.timing?.length > 0 && med.timing.length <= 4) return med.timing.length;
    return 1;
  }

  const SLOT_LABELS = [
    { label: 'Morning',   icon: '🌅' },
    { label: 'Afternoon', icon: '☀️' },
    { label: 'Evening',   icon: '🌇' },
    { label: 'Night',     icon: '🌙' },
  ];

  return (
    <div className="au">
      {/* Permission banner */}
      <div className={`card ${perm === 'granted' ? 'notif-on' : 'notif-off'}`} style={{ marginBottom:14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom: perm !== 'granted' ? 14 : 0 }}>
          <span style={{ fontSize:34 }}>{perm === 'granted' ? '🔔' : '🔕'}</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:14, fontWeight:900, fontFamily:'Nunito,sans-serif', color:'var(--tx)' }}>
              Notifications:{' '}
              <span style={{ color: perm==='granted' ? 'var(--teal)' : perm==='denied' ? 'var(--red)' : 'var(--orange)' }}>
                {perm==='granted' ? '✅ Active' : perm==='denied' ? '❌ Blocked' : '⚠️ Not enabled'}
              </span>
            </div>
            <div style={{ fontSize:12, color:'var(--mu)', marginTop:2, fontWeight:600 }}>
              {perm === 'granted'
                ? 'Sound + alert at medicine times'
                : 'Enable to get alerts when app is in background'}
            </div>
          </div>
        </div>

        {perm !== 'granted' && (
          <button className="btn btn-p btn-w" onClick={reqPerm}
            style={{ background:'linear-gradient(135deg,#EC4899,#7C3AED)' }}>
            🔔 Enable Notifications + Sound
          </button>
        )}
        {perm === 'granted' && (
          <div className="btn-row" style={{ marginTop:12 }}>
            <button className="btn btn-t" style={{ flex:1 }} onClick={reqPerm}>🔔 Test Alert + Sound</button>
          </div>
        )}
        {perm === 'denied' && (
          <div style={{ marginTop:12, fontSize:12, color:'var(--mu)', background:'var(--surf2)', borderRadius:12, padding:12, lineHeight:2.2, fontWeight:600 }}>
            <strong style={{ color:'var(--tx)' }}>How to enable on Chrome:</strong><br/>
            📱 Android: Settings → Apps → Chrome → Notifications → Allow<br/>
            🖥️ PC: Click 🔒 lock in address bar → Notifications → Allow → Reload
          </div>
        )}
      </div>

      {meds.length === 0 ? (
        <div className="empty">
          <span className="empty-ico">⏰</span>
          <div className="empty-title">No Reminders Yet</div>
          <div className="empty-sub">Scan a prescription first, then set custom alarm times for each medicine below.</div>
        </div>
      ) : (
        <>
          <div className="sl">⏰ Medicine Reminders</div>
          <div style={{ fontSize:12, color:'var(--mu)', marginBottom:12, fontWeight:600 }}>
            Toggle the switch to enable/disable · Set your preferred times below
          </div>

          {meds.map((med, i) => {
            const on     = !!profile.reminders[med.name];
            const slots  = getSlotCount(med);

            return (
              <div key={med.name + i} className={`rem-card${on ? ' on' : ''} api`} style={{ animationDelay:`${i * .05}s` }}>
                {/* Header row with toggle */}
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:900, fontFamily:'Nunito,sans-serif', color:'var(--tx)' }}>
                      {med.name}
                    </div>
                    <div style={{ fontSize:12, color:'var(--mu)', marginTop:2, fontWeight:600 }}>
                      {[med.dosage, med.frequency].filter(Boolean).join(' · ')}
                    </div>
                  </div>

                  {/* Toggle - simple and reliable */}
                  <button
                    onClick={() => toggleReminder(med.name)}
                    style={{
                      width:56, height:30, borderRadius:99, border:'none', cursor:'pointer',
                      position:'relative', flexShrink:0,
                      background: on
                        ? 'linear-gradient(135deg,#14B8A6,#2DD4BF)'
                        : 'var(--surf3)',
                      boxShadow: on ? 'var(--s-teal)' : 'var(--ssm)',
                      transition: 'all .28s cubic-bezier(.22,.68,0,1.4)',
                    }}
                    title={on ? 'Click to turn OFF' : 'Click to turn ON'}
                    aria-label={on ? 'Reminder on, click to turn off' : 'Reminder off, click to turn on'}
                  >
                    <div style={{
                      position:'absolute',
                      width:22, height:22, borderRadius:'50%',
                      background: '#fff',
                      top:4,
                      left: on ? 30 : 4,
                      transition:'left .28s cubic-bezier(.22,.68,0,1.4)',
                      boxShadow:'2px 2px 5px rgba(0,0,0,.18)',
                    }}/>
                  </button>
                </div>

                {/* Status indicator */}
                <div style={{ marginTop:6, fontSize:11, fontWeight:700,
                  color: on ? 'var(--teal)' : 'var(--mu)' }}>
                  {on ? '🔔 Reminder is ON — set times below' : '🔕 Reminder is OFF — toggle to enable'}
                </div>

                {/* Time pickers — shown when ON */}
                {on && (
                  <div style={{ marginTop:12 }}>
                    <div style={{ fontSize:11, color:'var(--violet)', fontWeight:900, marginBottom:8, textTransform:'uppercase', letterSpacing:'.07em', fontFamily:'Nunito,sans-serif' }}>
                      🕐 Set alarm times ({slots} dose{slots > 1 ? 's' : ''}/day):
                    </div>
                    <div className="time-grid">
                      {Array.from({ length: slots }).map((_, si) => (
                        <div key={si} className="time-slot">
                          <div className="time-lbl">
                            {SLOT_LABELS[si]?.icon || '💊'} {SLOT_LABELS[si]?.label || `Dose ${si+1}`}
                          </div>
                          <input
                            type="time"
                            className="time-inp"
                            value={getTimeVal(med.name, si)}
                            onChange={e => setTime(med.name, si, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop:8, fontSize:11, color:'var(--teal)', fontWeight:700 }}>
                      ✅ Alarm will fire at these times · Keep app open or in background
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ fontSize:11, color:'var(--mu)', textAlign:'center', paddingTop:8, lineHeight:2, fontWeight:600 }}>
            For lock-screen alerts, enable Notifications above.<br/>
            ⚠️ App must be open or running in background to trigger alarms.
          </div>
        </>
      )}
    </div>
  );
}
