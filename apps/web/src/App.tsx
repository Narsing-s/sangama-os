import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity, Bell, CheckCircle2, Compass, Download, Filter, HandHeart,
  Home, MapPin, Plus, Search, Trash2, Users, X, CalendarDays,
  Package, ClipboardList, RefreshCw, HeartHandshake
} from 'lucide-react';

type Category = 'Infrastructure' | 'Environment' | 'Public services' | 'Safety' | 'Community';
type Status = 'Open' | 'In progress' | 'Under review' | 'Resolved';
type Priority = 'low' | 'medium' | 'high' | 'urgent';
type ActionItem = {
  id: string; title: string; description: string; category: Category;
  priority: Priority; status: Status; createdAt: string;
};
const STORAGE_KEY = 'sangama.actions.v2';
const seed: ActionItem[] = [
  { id: 'SG-2048', title: 'Streetlight not working near the community park', description: 'The light near the east entrance has been out for three evenings.', category: 'Infrastructure', priority: 'high', status: 'In progress', createdAt: '2026-11-28T09:30:00.000Z' },
  { id: 'SG-2047', title: 'Organise a weekend lake clean-up', description: 'Coordinate volunteers and collect cleanup supplies.', category: 'Environment', priority: 'medium', status: 'Open', createdAt: '2026-11-27T08:00:00.000Z' },
  { id: 'SG-2046', title: 'Request for drinking water point', description: 'Identify a safe and accessible location for a public water point.', category: 'Public services', priority: 'medium', status: 'Under review', createdAt: '2026-11-25T10:00:00.000Z' }
];
const categories: Category[] = ['Infrastructure', 'Environment', 'Public services', 'Safety', 'Community'];
const statuses: Status[] = ['Open', 'In progress', 'Under review', 'Resolved'];
function readActions(): ActionItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as ActionItem[];
    }
  } catch { /* Recover safely from malformed local data. */ }
  return seed;
}
function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  URL.revokeObjectURL(url);
}
export default function App() {
  const [items, setItems] = useState<ActionItem[]>(readActions);
  const [page, setPage] = useState('Overview');
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<ActionItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Community');
  const [priority, setPriority] = useState<Priority>('medium');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [notice, setNotice] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); setNotice(''); }
    catch { setNotice('Storage is full or unavailable. Export your data before continuing.'); }
  }, [items]);
  useEffect(() => {
    const onOnline = () => setOnline(true), onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline); window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  const filtered = useMemo(() => items.filter(item => {
    const text = (item.title + ' ' + item.description + ' ' + item.id).toLowerCase();
    return text.includes(query.toLowerCase()) &&
      (statusFilter === 'All' || item.status === statusFilter) &&
      (categoryFilter === 'All' || item.category === categoryFilter) &&
      (page !== 'Action centre' || item.status !== 'Resolved');
  }), [items, query, statusFilter, categoryFilter, page]);

  const stats = useMemo(() => ({
    open: items.filter(i => i.status === 'Open').length,
    progress: items.filter(i => i.status === 'In progress').length,
    resolved: items.filter(i => i.status === 'Resolved').length,
    total: items.length
  }), [items]);

  function openCreate() {
    setEditing(null); setTitle(''); setDescription(''); setCategory('Community'); setPriority('medium'); setShow(true);
  }
  function openEdit(item: ActionItem) {
    setEditing(item); setTitle(item.title); setDescription(item.description); setCategory(item.category); setPriority(item.priority); setShow(true);
  }
  function save(e: FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (clean.length < 5) return;
    if (editing) {
      setItems(current => current.map(item => item.id === editing.id ? { ...item, title: clean, description: description.trim(), category, priority } : item));
      setNotice('Action updated and saved on this device.');
    } else {
      const item: ActionItem = {
        id: 'SG-' + Date.now().toString().slice(-8), title: clean, description: description.trim(),
        category, priority, status: 'Open', createdAt: new Date().toISOString()
      };
      setItems(current => [item, ...current]);
      setNotice('Action created and saved on this device.');
    }
    setShow(false);
  }
  function changeStatus(id: string, status: Status) {
    setItems(current => current.map(item => item.id === id ? { ...item, status } : item));
  }
  function removeItem(id: string) {
    if (window.confirm('Delete this action from this device? This cannot be undone.')) {
      setItems(current => current.filter(item => item.id !== id));
      setNotice('Action deleted from this device.');
    }
  }
  function exportData() {
    const header = ['id','title','description','category','priority','status','createdAt'];
    const csv = [header, ...items.map(item => header.map(key => String(item[key as keyof ActionItem] ?? '')))]
      .map(row => row.map(value => '"' + value.replace(/"/g, '""') + '"').join(',')).join('\r\n');
    downloadFile('sangama-actions.csv', csv, 'text/csv;charset=utf-8');
    setNotice('CSV export prepared.');
  }
  function resetDemo() {
    if (window.confirm('Restore the sample actions? Your current local actions will be replaced. Export first if needed.')) {
      setItems(seed); setNotice('Sample actions restored.');
    }
  }

  const nav = [
    { label: 'Overview', icon: Home }, { label: 'Action centre', icon: CheckCircle2 },
    { label: 'Community', icon: Users }, { label: 'Volunteers', icon: HandHeart },
    { label: 'Resources', icon: Package }
  ];
  return <div className="layout">
    <aside>
      <h2>◈ Sangama<small>COMMUNITY OS</small></h2>
      <p className="workspace">Community workspace<br/><small>Local-first workspace</small></p>
      <label>WORKSPACE</label>
      {nav.map(({label, icon: Icon}) => <button key={label} className={'nav ' + (page === label ? 'active' : '')} onClick={() => setPage(label)}><Icon size={18}/>{label}</button>)}
      <footer>Built for people-powered progress.<br/>Open source by design.</footer>
    </aside>
    <main>
      <header><span>Workspace　/　<b>{page}</b></span><span className="connection"><i className={online ? 'dot online' : 'dot'}/>{online ? 'Available offline' : 'Offline mode'}　·　Local data</span></header>
      <section>
        <small className="eyebrow">YOUR COMMUNITY, IN MOTION</small>
        <div className="intro"><div><h1>{page === 'Overview' ? <>Good day,<br/>let's make things happen.</> : page}</h1><p>{page === 'Overview' ? 'A clear view of community actions saved in this workspace.' : 'Manage and review your community workspace data.'}</p></div>
          <button className="primary" onClick={openCreate}><Plus size={17}/> Create an action</button>
        </div>
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        <div className="stats">
          {[[Activity,'Total actions',stats.total],[Compass,'Open',stats.open],[Users,'In progress',stats.progress],[CheckCircle2,'Resolved',stats.resolved]].map(([Icon,label,value]: any) => <article key={label}><Icon/><small>{label}</small><strong>{value}</strong><em>Live count from this device</em></article>)}
        </div>
        {page === 'Overview' && <div className="hero"><div><small>COMMUNITY MOMENTUM</small><h2>Small actions.<br/>Meaningful change.</h2><p>Track requests, coordinate people and keep a record of local progress.</p></div><HeartHandshake size={64}/></div>}
        {page === 'Community' && <div className="info-panel"><Users/><div><b>Community workspace</b><p>Community records and participation profiles will appear here when a verified identity and shared backend are connected. Your local actions are available below.</p></div></div>}
        {page === 'Volunteers' && <div className="info-panel"><HandHeart/><div><b>Volunteer coordination</b><p>Volunteer registration, attendance and contact details are not enabled yet. This workspace does not collect personal details or claim volunteer participation.</p></div></div>}
        {page === 'Resources' && <div className="info-panel"><Package/><div><b>Shared resources</b><p>Resource listings and reservations require shared server storage. Use action records below to track community needs in this local workspace.</p></div></div>}
        <div className="section-heading"><div><small className="eyebrow">{page === 'Action centre' ? 'NEEDS ATTENTION' : 'WORKSPACE RECORDS'}</small><h2>{page === 'Action centre' ? 'Active actions' : 'Community actions'}</h2></div><button className="secondary" onClick={exportData}><Download size={15}/> Export CSV</button></div>
        <div className="filters">
          <label className="search"><Search size={16}/><input aria-label="Search actions" placeholder="Search actions..." value={query} onChange={e => setQuery(e.target.value)}/></label>
          <label><Filter size={15}/><select aria-label="Filter by status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label><select aria-label="Filter by category" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option>All</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        </div>
        <div className="list">
          {filtered.map(item => <article key={item.id} className="action-row">
            <MapPin/><div className="action-copy"><b>{item.title}</b><small>{item.id} · {item.category} · {new Date(item.createdAt).toLocaleDateString()}</small>{item.description && <p>{item.description}</p>}</div>
            <span className={'priority ' + item.priority}>{item.priority}</span>
            <select aria-label={'Status for ' + item.title} value={item.status} onChange={e => changeStatus(item.id, e.target.value as Status)}>{statuses.map(s => <option key={s}>{s}</option>)}</select>
            <button className="icon-button" onClick={() => openEdit(item)} aria-label={'Edit ' + item.title}>Edit</button>
            <button className="icon-button danger" onClick={() => removeItem(item.id)} aria-label={'Delete ' + item.title}><Trash2 size={15}/></button>
          </article>)}
          {filtered.length === 0 && <div className="empty"><ClipboardList size={25}/><b>No matching actions</b><p>Try another search or filter, or create a new action.</p><button className="secondary" onClick={() => {setQuery('');setStatusFilter('All');setCategoryFilter('All');}}>Clear filters</button></div>}
        </div>
        <div className="workspace-tools"><span><CalendarDays size={14}/> {items.length} saved record(s)</span><button onClick={resetDemo}><RefreshCw size={14}/> Restore sample data</button></div>
        <p className="data-note">Local-first mode: records are stored in this browser only and are not published or shared with other users. Multi-user accounts, server sync, notifications and live maps require the production identity and API services described in the deployment guide.</p>
      </section>
    </main>
    {show && <div className="modal" role="presentation" onMouseDown={e => {if (e.target === e.currentTarget) setShow(false);}}>
      <form onSubmit={save} aria-labelledby="dialog-title">
        <button type="button" className="close" onClick={() => setShow(false)} aria-label="Close"><X/></button>
        <h2 id="dialog-title">{editing ? 'Edit action' : 'Create an action'}</h2>
        <label>What needs attention?<input value={title} onChange={e => setTitle(e.target.value)} minLength={5} maxLength={180} required autoFocus placeholder="Describe the community action"/></label>
        <label>Details<textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={5000} rows={4} placeholder="Add useful context (optional)"/></label>
        <div className="form-grid"><label>Category<select value={category} onChange={e => setCategory(e.target.value as Category)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label>Priority<select value={priority} onChange={e => setPriority(e.target.value as Priority)}>{(['low','medium','high','urgent'] as Priority[]).map(p => <option key={p}>{p}</option>)}</select></label></div>
        <button className="primary" type="submit">{editing ? 'Save changes' : 'Create action'}</button>
        <p>Saved locally on this device. It will not be publicly submitted.</p>
      </form>
    </div>}
  </div>;
}
