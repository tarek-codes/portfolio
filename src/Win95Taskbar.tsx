import {useEffect, useState} from 'react';
import {getLenis} from './motion';

/** Windows 95's taskbar: a Start button, the open "window" and a clock in the tray. Only shown with the Windows 95 look. */
export default function Win95Taskbar() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  const top = () => { const l = getLenis(); if (l) l.scrollTo(0, {immediate: true}); else window.scrollTo(0, 0); };
  return (
    <div className="w95-taskbar" role="presentation">
      <button type="button" className="w95-start" onClick={top} aria-label="Start: back to the top">
        <span className="w95-flag" aria-hidden="true"><i /><i /><i /><i /></span>
        <b>Start</b>
      </button>
      <span className="w95-sep" aria-hidden="true" />
      <span className="w95-task" aria-hidden="true"><span className="w95-task-ico" />Tarek Alam Bhuiyan</span>
      <span className="w95-tray" aria-hidden="true">{now.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}</span>
    </div>
  );
}
