import {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {getLenis} from './motion';
import {VIBES, type VibeId} from './themes';
import {profile} from './content';

const SECTIONS: [string, string][] = [['Home', '/'], ['About', '/#about'], ['Experience', '/#experience'], ['Education', '/#education'], ['Projects', '/#projects'], ['Skills', '/#skills'], ['Achievements', '/#achievements']];
const INTERESTS: [string, string][] = [['Travelling', '/interests/travelling'], ['Photography', '/interests/photography'], ['Writing', '/interests/writing'], ['Music', '/interests/music'], ['Memes', '/interests/memes'], ['Watching', '/interests/watching'], ['Video Games', '/interests/gaming'], ['Learning', '/interests/learning']];

const Folder = () => <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="M2 8h10l3 3h15v17H2z" fill="#e8c84a" stroke="#000" strokeWidth="1" /><path d="M2 13h28v15H2z" fill="#fff08a" stroke="#000" strokeWidth="1" /></svg>;
const Computer = () => <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect x="4" y="3" width="24" height="17" fill="#c0c0c0" stroke="#000" /><rect x="7" y="6" width="18" height="11" fill="#008080" stroke="#000" /><rect x="10" y="22" width="12" height="3" fill="#c0c0c0" stroke="#000" /><rect x="6" y="25" width="20" height="4" fill="#c0c0c0" stroke="#000" /></svg>;
const Bin = () => <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="M8 8h16l-2 21H10z" fill="#d6d6d6" stroke="#000" /><path d="M6 6h20v3H6z" fill="#c0c0c0" stroke="#000" /><path d="M13 12v14M16 12v14M19 12v14" stroke="#555" /></svg>;

/** The Windows 95 look is a whole little OS: desktop icons, a working Start menu, a taskbar, and a Shut Down. Only mounted with that look. */
export default function Win95Taskbar({vibe, mode, onPick, onMode}: {vibe: VibeId; mode: 'light' | 'dark'; onPick: (id: VibeId) => void; onMode: (m: 'light' | 'dark') => void}) {
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [menu, setMenu] = useState(false);
  const [min, setMin] = useState(false); // window minimised: the desktop shows
  const [dialog, setDialog] = useState<'' | 'shutdown' | 'help'>('');
  const [off, setOff] = useState(false);
  const [sel, setSel] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  useEffect(() => { document.documentElement.classList.toggle('w95-min', min); return () => document.documentElement.classList.remove('w95-min'); }, [min]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    window.addEventListener('pointerdown', away);
    return () => window.removeEventListener('pointerdown', away);
  }, [menu]);
  useEffect(() => {
    if (!off) return;
    const back = () => { setOff(false); setDialog(''); };
    const t = setTimeout(() => window.addEventListener('keydown', back, {once: true}), 300);
    return () => { clearTimeout(t); window.removeEventListener('keydown', back); };
  }, [off]);

  const go = (to: string) => {
    setMenu(false); setMin(false);
    navigate(to);
    if (to === '/') requestAnimationFrame(() => { const l = getLenis(); if (l) l.scrollTo(0, {immediate: true}); else window.scrollTo(0, 0); });
  };

  if (off) return <div className="w95-off" onClick={() => { setOff(false); setDialog(''); }} role="presentation"><p>It's now safe to turn off<br />your computer.</p><small>Click or press any key to restart</small></div>;

  const time = now.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  return (
    <>
      <div className="w95-top" aria-hidden="true">
        <div className="w95-title">
          <span><i className="w95-title-ico" />Tarek Alam Bhuiyan - Portfolio</span>
          <span className="w95-btns"><b onClick={() => setMin(true)} title="Minimize">_</b><b title="Maximize">□</b><b onClick={() => setDialog('shutdown')} title="Close">×</b></span>
        </div>
      </div>

      <div className="w95-desktop">
        {[['My Portfolio', Folder, () => setMin(false)], ['My Computer', Computer, () => go('/setup')], ['Recycle Bin', Bin, () => {}]].map(([label, Ico, open]) => {
          const I = Ico as typeof Folder;
          return (
            <button key={label as string} type="button" className={`w95-icon${sel === label ? ' is-sel' : ''}`} onClick={() => setSel(label as string)} onDoubleClick={open as () => void}>
              <I /><span>{label as string}</span>
            </button>
          );
        })}
      </div>

      {dialog === 'help' && (
        <div className="w95-dim" role="presentation">
          <div className="w95-dialog" role="dialog" aria-label="About">
            <div className="w95-title"><span>About Portfolio</span><span className="w95-btns"><b onClick={() => setDialog('')}>×</b></span></div>
            <div className="w95-dbody">
              <Folder />
              <div>
                <p><b>{profile.name}</b><br />{profile.role}</p>
                <p>Use Start → Programs to open any section, or Settings to change the look.<br /><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
                <div className="w95-dbtns"><button type="button" onClick={() => setDialog('')} autoFocus>OK</button></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {dialog === 'shutdown' && (
        <div className="w95-dim" role="presentation">
          <div className="w95-dialog" role="dialog" aria-label="Shut Down Windows">
            <div className="w95-title"><span>Shut Down Windows</span><span className="w95-btns"><b onClick={() => setDialog('')}>×</b></span></div>
            <div className="w95-dbody">
              <Computer />
              <div>
                <p>Are you sure you want to shut down your computer?</p>
                <div className="w95-dbtns"><button type="button" onClick={() => setOff(true)} autoFocus>Yes</button><button type="button" onClick={() => setDialog('')}>No</button></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={menuRef}>
        {menu && (
          <div className="w95-sm" role="menu">
            <div className="w95-sm-side"><span>Windows<b>95</b></span></div>
            <ul>
              <li className="has-sub"><span>Programs</span>
                <ul className="w95-sub">
                  {SECTIONS.map(([l, to]) => <li key={l}><button type="button" onClick={() => go(to)}>{l}</button></li>)}
                  <li className="w95-hr" />
                  {INTERESTS.map(([l, to]) => <li key={l}><button type="button" onClick={() => go(to)}>{l}</button></li>)}
                </ul>
              </li>
              <li className="has-sub"><span>Settings</span>
                <ul className="w95-sub">
                  {VIBES.map((v) => <li key={v.id}><button type="button" className={v.id === vibe ? 'is-on' : ''} onClick={() => { setMenu(false); onPick(v.id); }}>{v.name}</button></li>)}
                  <li className="w95-hr" />
                  <li><button type="button" onClick={() => { setMenu(false); onMode(mode === 'dark' ? 'light' : 'dark'); }}>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</button></li>
                </ul>
              </li>
              <li><button type="button" onClick={() => go('/setup')}>Documents: My Setup</button></li>
              <li><button type="button" onClick={() => { setMenu(false); setMin(true); }}>Show Desktop</button></li>
              <li><button type="button" onClick={() => { setMenu(false); setDialog('help'); }}>Help</button></li>
              <li className="w95-hr" />
              <li><button type="button" onClick={() => { setMenu(false); setDialog('shutdown'); }}>Shut Down...</button></li>
            </ul>
          </div>
        )}
        <div className="w95-taskbar" role="presentation">
          <button type="button" className={`w95-start${menu ? ' is-down' : ''}`} onClick={() => setMenu((m) => !m)} aria-label="Start menu" aria-expanded={menu}>
            <span className="w95-flag" aria-hidden="true"><i /><i /><i /><i /></span>
            <b>Start</b>
          </button>
          <span className="w95-sep" aria-hidden="true" />
          <button type="button" className={`w95-task${min ? '' : ' is-down'}`} onClick={() => setMin((m) => !m)}><span className="w95-task-ico" />Tarek Alam Bhuiyan</button>
          <span className="w95-tray" title={now.toLocaleDateString([], {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'})}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#000" /><path d="M11 5q2 3 0 6" stroke="#000" fill="none" /></svg>
            {time}
          </span>
        </div>
      </div>
    </>
  );
}
