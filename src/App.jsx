import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic2, Guitar, Settings, Plus, ChevronLeft, ChevronRight, Trash2, X, Check,
  CalendarDays, ListChecks, Wallet, FolderLock, Heart, Cloud, Download, Copy,
  Upload, ExternalLink, Sparkles, ShoppingCart, PiggyBank, FileText, Image as ImageIcon,
  Music, Home, PawPrint, DollarSign, RefreshCw, Clock, Tag, Search, Store
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie
} from 'recharts';
import { SMARTCART_STORES, SMARTCART_DEALS, SMARTCART_NEED_TO_BUY } from './smartcartSeed.js';

/* ------------------------------------------------------------------ */
/* Environment helper (never bare import.meta.env)                     */
/* ------------------------------------------------------------------ */
function getEnv(key) {
  try {
    if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) return window.__ENV__[key];
  } catch (e) { /* noop */ }
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) return process.env[key];
  } catch (e) { /* noop */ }
  return '';
}

const DEFAULT_SPACE = 'JOSH-AND-ME-2026';
/* Public OAuth client ID for the "Us App" Google Cloud project (us-app-516017).
   Client IDs are public identifiers, safe to ship in client code. */
const DEFAULT_GOOGLE_CLIENT_ID = '636482152638-q9r0a2n9i8d94426pred6sm763d8brv8.apps.googleusercontent.com';
const uid = () => Math.random().toString(36).slice(2, 10);
const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const cents = (c) => (c == null ? '' : '$' + (c / 100).toFixed(2));

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function addDays(base, n) {
  const d = new Date(base + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtDate(s) {
  if (!s) return '';
  const d = new Date(s + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtDateLong(s) {
  if (!s) return '';
  const d = new Date(s + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */
const EVENT_CATEGORIES = ['Music & Jam', 'Date Night', 'Home & Pet', 'Getaway', 'Milestone'];
const SHOP_CATEGORIES = ['Groceries', 'Music Gear', 'Home', 'Pets'];
const EXPENSE_CATEGORIES = ['Music Gear', 'Groceries', 'Home & Bills', 'Date Night', 'Savings'];
const FOLDERS = [
  { id: 'ids', name: "ID's & Personal Files", desc: 'Passports, licenses, SSN cards & personal records', icon: '🪪' },
  { id: 'legal', name: 'Legal Documents', desc: 'Leases, insurance policies, contracts & titles', icon: '⚖️' },
  { id: 'medical', name: 'Medical History', desc: 'Immunizations, prescriptions, dental & vet records', icon: '🩺' },
  { id: 'misc', name: 'Misc.', desc: 'Stage tech riders, warranties, receipts & notes', icon: '🗂️' }
];
const MOODS = [
  { label: 'Obsessed With You', emoji: '🖤' },
  { label: 'Song Stuck In My Head', emoji: '🎤' },
  { label: 'Guitar Serenade', emoji: '🎸' },
  { label: 'Midnight Romance', emoji: '🦇' }
];
const PHOTO_PRESETS = [
  { id: 'stage', label: 'On Stage', emoji: '🎤', grad: 'linear-gradient(135deg,#7C3AED,#2B2E38)' },
  { id: 'guitar', label: 'Guitar Night', emoji: '🎸', grad: 'linear-gradient(135deg,#9333EA,#5B21B6)' },
  { id: 'date', label: 'Date Night', emoji: '🍷', grad: 'linear-gradient(135deg,#DB2777,#7C3AED)' },
  { id: 'home', label: 'Home & Pet', emoji: '🐾', grad: 'linear-gradient(135deg,#6D28D9,#A78BFA)' },
  { id: 'trip', label: 'Getaway', emoji: '🍂', grad: 'linear-gradient(135deg,#B45309,#7C3AED)' },
  { id: 'star', label: 'Milestone', emoji: '⭐', grad: 'linear-gradient(135deg,#2B2E38,#7C3AED)' }
];
const PRIORITY_STYLE = {
  High: 'bg-red-100 text-red-700 border border-red-200',
  Medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  Low: 'bg-[#EDE9FE] text-[#5B21B6] border border-[#DDD4EE]'
};

/* ------------------------------------------------------------------ */
/* Seed data                                                           */
/* ------------------------------------------------------------------ */
function seedData() {
  const t = todayStr();
  const shopSeed = SMARTCART_NEED_TO_BUY.map((h) => ({
    id: uid(),
    name: h.name,
    category: h.category === 'Pet' ? 'Pets' : 'Home',
    done: false,
    addedBy: 'You'
  }));
  return {
    events: [
      { id: uid(), title: 'Living-room jam & setlist run-through', date: addDays(t, 1), time: '7:30 PM', category: 'Music & Jam', notes: 'Work on the new harmony parts.', image: 'stage', addedBy: 'Josh', source: 'us' },
      { id: uid(), title: 'Date night — dinner & a record store crawl', date: addDays(t, 4), time: '6:00 PM', category: 'Date Night', notes: 'Try the new place downtown.', image: 'date', addedBy: 'You', source: 'us' },
      { id: uid(), title: 'Salem autumn trip — book the cabin', date: addDays(t, 9), time: 'All day', category: 'Getaway', notes: 'Savings goal covers this one.', image: 'trip', addedBy: 'You', source: 'us' },
      { id: uid(), title: 'Vet check-up & flea meds', date: addDays(t, 6), time: '10:00 AM', category: 'Home & Pet', notes: 'Bring the vaccine card.', image: 'home', addedBy: 'Josh', source: 'us' }
    ],
    shopping: [
      { id: uid(), name: 'Eggs & whole milk', category: 'Groceries', done: false, addedBy: 'You' },
      { id: uid(), name: 'Guitar strings — medium gauge', category: 'Music Gear', done: false, addedBy: 'Josh' },
      ...shopSeed
    ],
    honeyJosh: [
      { id: uid(), text: 'Restring the acoustic before Friday', priority: 'High', done: false },
      { id: uid(), text: 'Take the trash bins to the curb', priority: 'Medium', done: false },
      { id: uid(), text: 'Fix the wobbly shelf in the hallway', priority: 'Low', done: true }
    ],
    honeyYou: [
      { id: uid(), text: 'Water the porch plants', priority: 'Medium', done: false },
      { id: uid(), text: 'Book Sulli’s next check-up', priority: 'High', done: false },
      { id: uid(), text: 'Sort the mail pile on the counter', priority: 'Low', done: false }
    ],
    expenses: [
      { id: uid(), label: 'Groceries — Food Lion run', category: 'Groceries', amount: 86.4, paidBy: 'You', date: addDays(t, -2) },
      { id: uid(), label: 'New capo + picks', category: 'Music Gear', amount: 24.99, paidBy: 'Josh', date: addDays(t, -3) },
      { id: uid(), label: 'Power bill', category: 'Home & Bills', amount: 132.1, paidBy: 'You', date: addDays(t, -5) },
      { id: uid(), label: 'Pizza & movie night', category: 'Date Night', amount: 41.5, paidBy: 'Josh', date: addDays(t, -6) },
      { id: uid(), label: 'Savings transfer', category: 'Savings', amount: 150, paidBy: 'You', date: addDays(t, -7) }
    ],
    budget: 4200,
    savingsBoosts: 0,
    savingsGoal: 1800,
    savingsGoalName: 'Home Studio Gear & Salem Autumn Trip',
    documents: [
      { id: uid(), folder: 'ids', name: 'Driver’s Licenses (both)', desc: 'Scans of both licenses', image: null, date: addDays(t, -30) },
      { id: uid(), folder: 'legal', name: 'Lease — Current Rental', desc: 'Current rental lease', image: null, date: addDays(t, -60) },
      { id: uid(), folder: 'medical', name: 'Vaccination Records', desc: 'Family immunization cards', image: null, date: addDays(t, -45) },
      { id: uid(), folder: 'misc', name: 'Stage Tech Rider', desc: 'Standard rider for gigs', image: null, date: addDays(t, -12) }
    ],
    loveNotes: [
      { id: uid(), from: 'Josh', to: 'You', message: 'Heard our song in the grocery store today and just stood there grinning like an idiot. Love you.', mood: 'Song Stuck In My Head', emoji: '🎤', date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
      { id: uid(), from: 'You', to: 'Josh', message: 'You, me, porch, two guitars, nowhere to be. That’s the whole plan.', mood: 'Midnight Romance', emoji: '🦇', date: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString() }
    ]
  };
}

/* ------------------------------------------------------------------ */
/* Storage engine: per-space localStorage + cross-tab storage events   */
/* ------------------------------------------------------------------ */
function storageKey(code) { return 'us_nocturne_space_' + code; }

function loadSpace(code) {
  try {
    const raw = localStorage.getItem(storageKey(code));
    if (raw) return JSON.parse(raw);
  } catch (e) { /* noop */ }
  return seedData();
}

function svgDocPreview(name) {
  const safe = String(name || 'Document').replace(/[<>&"]/g, '').slice(0, 42);
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>"
    + "<rect width='400' height='300' fill='#FAF7FF'/>"
    + "<rect x='110' y='30' width='180' height='240' rx='10' fill='#FFFFFF' stroke='#DDD4EE' stroke-width='3'/>"
    + "<circle cx='200' cy='95' r='24' fill='#EDE9FE'/>"
    + "<text x='200' y='104' font-size='26' text-anchor='middle'>📄</text>"
    + "<text x='200' y='150' font-size='15' font-family='sans-serif' fill='#2B2E38' text-anchor='middle'>" + safe + "</text>"
    + "<rect x='140' y='175' width='120' height='8' rx='4' fill='#DDD4EE'/>"
    + "<rect x='155' y='195' width='90' height='8' rx='4' fill='#EDE9FE'/>"
    + "<rect x='165' y='215' width='70' height='8' rx='4' fill='#EDE9FE'/>"
    + '</svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* Small atoms */
function Pill({ children, dark }) {
  return (
    <span className={'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ' + (dark ? 'bg-[#2B2E38] text-white' : 'bg-[#EDE9FE] text-[#5B21B6]')}>
      {children}
    </span>
  );
}
function Card({ children, className }) {
  return <div className={'rounded-2xl border border-[#DDD4EE] bg-white p-5 shadow-sm ' + (className || '')}>{children}</div>;
}
function CardTitle({ icon, children, right }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="flex items-center gap-2 text-base font-bold text-[#1F242D]">{icon}{children}</h3>
      {right}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable list blocks                                                */
/* ------------------------------------------------------------------ */
function HoneyDoList({ title, badge, items, onAdd, onToggle, onDelete, darkBadge }) {
  const [text, setText] = useState('');
  const [prio, setPrio] = useState('Medium');
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className={'rounded-full px-3 py-1 text-xs font-bold ' + (darkBadge ? 'bg-[#2B2E38] text-white' : 'bg-[#7C3AED] text-white')}>{badge}</span>
        <h4 className="font-bold text-[#1F242D]">{title}</h4>
        <span className="text-xs text-[#6B7280]">{items.filter((i) => !i.done).length} open</span>
      </div>
      <div className="mb-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && text.trim()) { onAdd(text.trim(), prio); setText(''); } }}
          placeholder="Add a honey-do…" className="min-w-0 flex-1 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        <select value={prio} onChange={(e) => setPrio(e.target.value)} className="rounded-xl border border-[#DDD4EE] bg-white px-2 py-2 text-sm">
          <option>High</option><option>Medium</option><option>Low</option>
        </select>
        <button onClick={() => { if (text.trim()) { onAdd(text.trim(), prio); setText(''); } }}
          className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">Add</button>
      </div>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-2 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2">
            <input type="checkbox" checked={i.done} onChange={() => onToggle(i.id)} className="h-4 w-4 accent-[#7C3AED]" />
            <span className={'flex-1 text-sm ' + (i.done ? 'text-[#6B7280] line-through' : 'text-[#1F242D]')}>{i.text}</span>
            <span className={'rounded-full px-2 py-0.5 text-[11px] font-semibold ' + (PRIORITY_STYLE[i.priority] || PRIORITY_STYLE.Medium)}>{i.priority}</span>
            <button onClick={() => onDelete(i.id)} className="text-[#6B7280] hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-[#6B7280]">Nothing here — enjoy the quiet.</li>}
      </ul>
    </div>
  );
}

function ShoppingListBlock({ items, activeUser, onAdd, onToggle, onDelete, onClearDone, compact }) {
  const [name, setName] = useState('');
  const [cat, setCat] = useState('Groceries');
  return (
    <div>
      <div className="mb-3 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) { onAdd(name.trim(), cat); setName(''); } }}
          placeholder="Add to the shopping list…" className="min-w-0 flex-1 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-xl border border-[#DDD4EE] bg-white px-2 py-2 text-sm">
          {SHOP_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button onClick={() => { if (name.trim()) { onAdd(name.trim(), cat); setName(''); } }}
          className="rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]">Add</button>
      </div>
      <ul className="space-y-2">
        {(compact ? items.slice(0, 6) : items).map((i) => (
          <li key={i.id} className="flex items-center gap-2 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2">
            <input type="checkbox" checked={i.done} onChange={() => onToggle(i.id)} className="h-4 w-4 accent-[#7C3AED]" />
            <span className={'flex-1 text-sm ' + (i.done ? 'text-[#6B7280] line-through' : 'text-[#1F242D]')}>{i.name}</span>
            <Pill>{i.category}</Pill>
            <span className="text-[11px] text-[#6B7280]">by {i.addedBy}</span>
            <button onClick={() => onDelete(i.id)} className="text-[#6B7280] hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-[#6B7280]">List is empty.</li>}
      </ul>
      <button onClick={onClearDone} className="mt-3 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9]">Clear Done</button>
    </div>
  );
}

function EventPhoto({ ev, className }) {
  const preset = PHOTO_PRESETS.find((p) => p.id === ev.image);
  if (ev.image && ev.image.startsWith('data:')) {
    return <img src={ev.image} alt="" className={'object-cover ' + (className || 'h-28 w-full rounded-xl')} />;
  }
  if (preset) {
    return (
      <div className={'flex items-center justify-center text-4xl ' + (className || 'h-28 w-full rounded-xl')} style={{ background: preset.grad }}>
        <span>{preset.emoji}</span>
      </div>
    );
  }
  return (
    <div className={'flex items-center justify-center text-4xl ' + (className || 'h-28 w-full rounded-xl')} style={{ background: 'linear-gradient(135deg,#7C3AED,#2B2E38)' }}>
      <span>📅</span>
    </div>
  );
}

function EventCard({ ev, onSendGoogle, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#DDD4EE] bg-white shadow-sm">
      <EventPhoto ev={ev} />
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-bold text-[#1F242D]">{ev.title}</h4>
          {ev.source === 'google' ? <Pill dark>Google</Pill> : <Pill>{ev.category}</Pill>}
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs text-[#4B5563]"><Clock size={12} /> {fmtDate(ev.date)}{ev.time ? ' • ' + ev.time : ''}</p>
        <p className="text-xs text-[#6B7280]">Added by {ev.addedBy}</p>
        {ev.notes && <p className="mt-1 text-xs text-[#4B5563]">{ev.notes}</p>}
        {(onSendGoogle || onEdit || onDelete) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {onSendGoogle && (
              <button onClick={() => onSendGoogle(ev)} className="inline-flex items-center gap-1 rounded-lg bg-[#2B2E38] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E2028]">
                <ExternalLink size={12} /> Send to Google Cal
              </button>
            )}
            {onEdit && (
              <button onClick={() => onEdit(ev)} className="inline-flex items-center gap-1 rounded-lg bg-[#7C3AED] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]">
                Edit
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(ev)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100">
                <Trash2 size={12} /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function googleTemplateUrl(ev) {
  const d = (ev.date || todayStr()).replace(/-/g, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title || 'Us event',
    dates: d + '/' + d,
    details: ev.notes || ''
  });
  return 'https://calendar.google.com/calendar/render?' + params.toString();
}

/* ------------------------------------------------------------------ */
/* HUB                                                                 */
/* ------------------------------------------------------------------ */
function HubView({ data, activeUser, go, openFolder, patch }) {
  const latestNote = data.loveNotes[0];
  const upcoming = [...data.events].filter((e) => e.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const spent = data.expenses.filter((e) => e.category !== 'Savings').reduce((s, e) => s + e.amount, 0);
  const saved = data.expenses.filter((e) => e.category === 'Savings').reduce((s, e) => s + e.amount, 0) + data.savingsBoosts;
  const remaining = data.budget - spent;
  const chartData = EXPENSE_CATEGORIES.map((c) => ({
    name: c,
    amount: data.expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0)
  }));
  const pieData = chartData.filter((d) => d.amount > 0);
  const PIE_COLORS = ['#7C3AED', '#2B2E38', '#9333EA', '#A78BFA', '#5B21B6'];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Daily Love Note hero */}
      <Card className="lg:col-span-2">
        <CardTitle icon={<Heart className="text-[#7C3AED]" size={19} />} right={<button onClick={() => go('lovenotes')} className="text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9]">Open the board →</button>}>
          Daily Love Note
        </CardTitle>
        {latestNote ? (
          <div className="rounded-2xl bg-[#FAF7FF] p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">{latestNote.emoji}</span>
              <Pill>{latestNote.mood}</Pill>
              <span className="text-xs text-[#6B7280]">From {latestNote.from} → {latestNote.to}</span>
            </div>
            <p className="text-lg font-medium leading-relaxed text-[#1F242D]">“{latestNote.message}”</p>
            <p className="mt-2 text-xs text-[#6B7280]">{new Date(latestNote.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
          </div>
        ) : <p className="text-sm text-[#6B7280]">No love notes yet — write the first one.</p>}
      </Card>

      {/* Calendar preview */}
      <Card>
        <CardTitle icon={<CalendarDays className="text-[#7C3AED]" size={19} />} right={<button onClick={() => go('calendar')} className="rounded-lg bg-[#7C3AED] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]">Full View</button>}>
          Family Calendar
        </CardTitle>
        <div className="space-y-3">
          {upcoming.map((ev) => (
            <div key={ev.id} className="flex gap-3">
              <EventPhoto ev={ev} className="h-14 w-14 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#1F242D]">{ev.title}</p>
                <p className="text-xs text-[#4B5563]">{fmtDate(ev.date)}{ev.time ? ' • ' + ev.time : ''}</p>
                <p className="text-xs text-[#6B7280]">{ev.category} • by {ev.addedBy}</p>
              </div>
            </div>
          ))}
          {upcoming.length === 0 && <p className="text-sm text-[#6B7280]">Nothing coming up. Add an event!</p>}
        </div>
      </Card>

      {/* Dual honey-do */}
      <Card>
        <CardTitle icon={<ListChecks className="text-[#7C3AED]" size={19} />}>Josh’s Honey-Do</CardTitle>
        <HoneyDoList title="" badge="Lead Guitar 🎸" darkBadge items={data.honeyJosh}
          onAdd={(text, priority) => patch({ honeyJosh: [{ id: uid(), text, priority, done: false }, ...data.honeyJosh] })}
          onToggle={(id) => patch({ honeyJosh: data.honeyJosh.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
          onDelete={(id) => patch({ honeyJosh: data.honeyJosh.filter((i) => i.id !== id) })} />
      </Card>
      <Card>
        <CardTitle icon={<ListChecks className="text-[#7C3AED]" size={19} />}>My Honey-Do</CardTitle>
        <HoneyDoList title="" badge="Lead Vocals 🎤" items={data.honeyYou}
          onAdd={(text, priority) => patch({ honeyYou: [{ id: uid(), text, priority, done: false }, ...data.honeyYou] })}
          onToggle={(id) => patch({ honeyYou: data.honeyYou.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
          onDelete={(id) => patch({ honeyYou: data.honeyYou.filter((i) => i.id !== id) })} />
      </Card>

      {/* Shopping */}
      <Card>
        <CardTitle icon={<ShoppingCart className="text-[#7C3AED]" size={19} />} right={<button onClick={() => go('lists')} className="text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9]">Full list →</button>}>
          Shared Shopping
        </CardTitle>
        <ShoppingListBlock compact items={data.shopping} activeUser={activeUser}
          onAdd={(name, category) => patch({ shopping: [{ id: uid(), name, category, done: false, addedBy: activeUser }, ...data.shopping] })}
          onToggle={(id) => patch({ shopping: data.shopping.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
          onDelete={(id) => patch({ shopping: data.shopping.filter((i) => i.id !== id) })}
          onClearDone={() => patch({ shopping: data.shopping.filter((i) => !i.done) })} />
      </Card>

      {/* Financial snapshot */}
      <Card className="lg:col-span-2">
        <CardTitle icon={<Wallet className="text-[#7C3AED]" size={19} />} right={<button onClick={() => go('finances')} className="text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9]">Our Finances →</button>}>
          Financial Snapshot
        </CardTitle>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div><p className="text-xs text-[#6B7280]">Monthly Budget</p><p className="text-xl font-bold">{money(data.budget)}</p></div>
          <div><p className="text-xs text-[#6B7280]">Total Spent</p><p className="text-xl font-bold">{money(spent)}</p></div>
          <div><p className="text-xs text-[#6B7280]">Budget Remaining</p><p className={'text-xl font-bold ' + (remaining < 0 ? 'text-red-600' : 'text-[#5B21B6]')}>{money(remaining)}</p></div>
          <div><p className="text-xs text-[#6B7280]">Saved So Far</p><p className="text-xl font-bold">{money(saved)}</p></div>
        </div>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-[#4B5563]">🎯 {data.savingsGoalName}</span><span className="text-[#6B7280]">{money(saved)} of {money(data.savingsGoal)}</span></div>
          <div className="h-3 overflow-hidden rounded-full bg-[#EDE9FE]">
            <div className="h-full rounded-full bg-[#7C3AED]" style={{ width: Math.min(100, (saved / data.savingsGoal) * 100) + '%' }} />
          </div>
        </div>
        <div className="mt-4 h-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="amount" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {pieData.map((d, i) => <Cell key={d.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => money(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2">
          {pieData.map((d, i) => <span key={d.name} className="inline-flex items-center gap-1 text-xs text-[#4B5563]"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />{d.name} {money(d.amount)}</span>)}
        </div>
      </Card>

      {/* Docs vault preview */}
      <Card>
        <CardTitle icon={<FolderLock className="text-[#7C3AED]" size={19} />} right={<button onClick={() => go('vault')} className="text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9]">Open vault →</button>}>
          Docs Vault
        </CardTitle>
        <div className="grid grid-cols-2 gap-3">
          {FOLDERS.map((f) => {
            const count = data.documents.filter((d) => d.folder === f.id).length;
            return (
              <button key={f.id} onClick={() => openFolder(f.id)} className="rounded-2xl border border-[#DDD4EE] bg-[#FAF7FF] p-3 text-left hover:border-[#7C3AED]">
                <div className="text-2xl">{f.icon}</div>
                <p className="mt-1 text-sm font-bold leading-tight text-[#1F242D]">{f.name}</p>
                <p className="text-xs text-[#6B7280]">{count} file{count === 1 ? '' : 's'}</p>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CALENDAR                                                            */
/* ------------------------------------------------------------------ */
function parseICS(text) {
  const out = [];
  const blocks = text.split('BEGIN:VEVENT').slice(1);
  for (const b of blocks) {
    const get = (k) => {
      const m = b.match(new RegExp(k + '(?:;[^:\\n]*)?:([^\\n\\r]*)'));
      return m ? m[1].trim() : '';
    };
    const raw = get('DTSTART');
    const dm = raw.match(/(\d{4})(\d{2})(\d{2})/);
    if (!dm) continue;
    out.push({
      id: uid(),
      title: get('SUMMARY') || 'Imported event',
      date: dm[1] + '-' + dm[2] + '-' + dm[3],
      time: '',
      category: 'Milestone',
      notes: get('DESCRIPTION') || '',
      image: 'star',
      addedBy: 'Google',
      source: 'google'
    });
  }
  return out;
}

/* Loads Google Identity Services (GIS) once and resolves when the OAuth2
   token client API is available. Used for the real "Sign in with Google"
   flow in the calendar's Google panel. */
function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    const ready = () => Boolean(window.google && window.google.accounts && window.google.accounts.oauth2);
    if (ready()) { resolve(); return; }
    if (!document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
    const t0 = Date.now();
    const iv = setInterval(() => {
      if (ready()) { clearInterval(iv); resolve(); }
      else if (Date.now() - t0 > 20000) { clearInterval(iv); reject(new Error('Google sign-in did not load — check your connection and try again.')); }
    }, 120);
  });
}

function CalendarView({ data, patch, activeUser }) {
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr());
  const [showGoogle, setShowGoogle] = useState(false);
  const [gCalId, setGCalId] = useState('primary');
  const [gClientId, setGClientId] = useState(() => {
    const baked = getEnv('VITE_GOOGLE_CLIENT_ID') || DEFAULT_GOOGLE_CLIENT_ID;
    try {
      const stored = localStorage.getItem('us_google_client_id') || '';
      return stored.includes('.apps.googleusercontent.com') ? stored : baked;
    } catch (e) { return baked; }
  });
  const [gConnectedEmail, setGConnectedEmail] = useState(() => {
    try { return localStorage.getItem('us_google_email') || ''; } catch (e) { return ''; }
  });
  const [gStatus, setGStatus] = useState('');
  const icsRef = useRef(null);
  const gTokenRef = useRef(null);
  const gTokenClientRef = useRef(null);
  const [modal, setModal] = useState(null);

  const first = new Date(cursor.y, cursor.m, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const ds = (d) => cursor.y + '-' + String(cursor.m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  const eventsOn = (dateStr) => data.events.filter((e) => e.date === dateStr);
  const dayEvents = eventsOn(selectedDateStr);
  const monthName = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const move = (n) => {
    const d = new Date(cursor.y, cursor.m + n, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  function saveClientId(v) {
    setGClientId(v);
    try { localStorage.setItem('us_google_client_id', v.trim()); } catch (e) { /* noop */ }
  }

  function currentToken() {
    const t = gTokenRef.current;
    return t && t.token && Date.now() < t.expiresAt - 60000 ? t.token : '';
  }

  function requestToken(interactive) {
    return new Promise((resolve, reject) => {
      (async () => {
        try {
          if (!gClientId.trim()) { reject(new Error('Paste your Google Client ID first — it is the one-time setup key for this device.')); return; }
          await loadGoogleScript();
          if (!gTokenClientRef.current) {
            gTokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
              client_id: gClientId.trim(),
              scope: 'https://www.googleapis.com/auth/calendar',
              callback: () => {}
            });
          }
          const client = gTokenClientRef.current;
          client.callback = (resp) => {
            if (resp && resp.access_token) {
              gTokenRef.current = { token: resp.access_token, expiresAt: Date.now() + Number(resp.expires_in || 3600) * 1000 };
              resolve(resp.access_token);
            } else {
              reject(new Error((resp && resp.error) || 'Sign-in was cancelled.'));
            }
          };
          client.error_callback = (err) => reject(new Error((err && err.type) || 'Sign-in failed.'));
          client.requestAccessToken({ prompt: interactive ? 'consent' : '' });
        } catch (e) { reject(e); }
      })();
    });
  }

  async function ensureToken(interactive) {
    const t = currentToken();
    return t || requestToken(interactive);
  }

  async function connectGoogle() {
    setGStatus('Opening Google sign-in…');
    try {
      const token = await requestToken(true);
      try {
        const ui = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } });
        if (ui.ok) {
          const info = await ui.json();
          if (info.email) {
            setGConnectedEmail(info.email);
            try { localStorage.setItem('us_google_email', info.email); } catch (e) { /* noop */ }
          }
        }
      } catch (e) { /* the account label is optional */ }
      await fetchGoogle(token);
    } catch (err) {
      setGStatus('Could not connect: ' + err.message);
    }
  }

  function disconnectGoogle() {
    const t = currentToken();
    try {
      if (t && window.google && window.google.accounts && window.google.accounts.oauth2) {
        window.google.accounts.oauth2.revoke(t, () => {});
      }
    } catch (e) { /* noop */ }
    gTokenRef.current = null;
    setGConnectedEmail('');
    try { localStorage.removeItem('us_google_email'); } catch (e) { /* noop */ }
    setGStatus('Disconnected from Google Calendar. Events already imported stay in the app until the next refresh.');
  }

  async function fetchGoogle(tokenOverride, excludeIds) {
    setGStatus('Fetching…');
    try {
      const token = tokenOverride || (await ensureToken(false));
      const url = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(gCalId || 'primary') + '/events?maxResults=250&singleEvents=true&orderBy=startTime&timeMin=' + new Date().toISOString();
      const res = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      const fetched = (json.items || []).map((it) => {
        const start = it.start || {};
        const date = (start.date || (start.dateTime || '').slice(0, 10) || todayStr());
        return {
          id: 'g-' + it.id,
          title: it.summary || 'Google event',
          date,
          time: start.dateTime ? new Date(start.dateTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
          category: 'Milestone',
          notes: it.description || '',
          image: 'star',
          addedBy: gConnectedEmail || 'Google',
          source: 'google'
        };
      });
      const kept = data.events.filter((e) => e.source !== 'google' && !(excludeIds && excludeIds.has(e.id)));
      patch({ events: [...kept, ...fetched] });
      setGStatus('Synced ' + fetched.length + ' events from Google Calendar.');
    } catch (err) {
      setGStatus('Could not fetch: ' + err.message);
    }
  }

  function buildGoogleBody(ev) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const pad = (n) => String(n).padStart(2, '0');
    const body = { summary: ev.title, description: ev.notes || '' };
    const m = String(ev.time || '').match(/(\d{1,2})(?::(\d{2}))?\s*([AaPp][Mm])?/);
    if (m) {
      let hh = parseInt(m[1], 10);
      const mm = parseInt(m[2] || '0', 10);
      const ap = (m[3] || '').toUpperCase();
      if (ap === 'PM' && hh < 12) hh += 12;
      if (ap === 'AM' && hh === 12) hh = 0;
      const startLocal = ev.date + 'T' + pad(hh) + ':' + pad(mm) + ':00';
      const endD = new Date(ev.date + 'T' + pad(hh) + ':' + pad(mm) + ':00');
      endD.setHours(endD.getHours() + 1);
      const endLocal = endD.getFullYear() + '-' + pad(endD.getMonth() + 1) + '-' + pad(endD.getDate()) + 'T' + pad(endD.getHours()) + ':' + pad(endD.getMinutes()) + ':00';
      body.start = { dateTime: startLocal, timeZone: tz };
      body.end = { dateTime: endLocal, timeZone: tz };
    } else {
      body.start = { date: ev.date };
      body.end = { date: addDays(ev.date, 1) };
    }
    return body;
  }

  async function pushToGoogle(ev) {
    try {
      const token = await ensureToken(true);
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(gCalId || 'primary') + '/events', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(buildGoogleBody(ev))
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      setGStatus('Added "' + ev.title + '" to Google Calendar.');
      await fetchGoogle(token, new Set([ev.id]));
    } catch (err) {
      window.open(googleTemplateUrl(ev), '_blank');
      setGStatus('Direct push did not go through (' + err.message + ') — opened Google Calendar pre-filled instead.');
    }
  }

  async function updateGoogleEvent(ev) {
    const token = await ensureToken(true);
    const googleId = String(ev.id).replace(/^g-/, '');
    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(gCalId || 'primary') + '/events/' + encodeURIComponent(googleId), {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(buildGoogleBody(ev))
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await fetchGoogle(token);
  }

  async function deleteEvent(ev) {
    if (!window.confirm('Delete "' + ev.title + '"?' + (ev.source === 'google' ? ' This also deletes it from your Google Calendar.' : ''))) return;
    if (ev.source === 'google') {
      try {
        const token = await ensureToken(true);
        const googleId = String(ev.id).replace(/^g-/, '');
        const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(gCalId || 'primary') + '/events/' + encodeURIComponent(googleId), {
          method: 'DELETE',
          headers: { Authorization: 'Bearer ' + token }
        });
        if (!res.ok && res.status !== 410) throw new Error('HTTP ' + res.status);
        patch({ events: data.events.filter((e) => e.id !== ev.id) });
        setGStatus('Deleted "' + ev.title + '" from the app and Google Calendar.');
      } catch (err) {
        patch({ events: data.events.filter((e) => e.id !== ev.id) });
        setGStatus('Removed "' + ev.title + '" here, but Google did not confirm the delete (' + err.message + ') — it may still be on your Google Calendar and could reappear on the next refresh.');
      }
    } else {
      patch({ events: data.events.filter((e) => e.id !== ev.id) });
      setGStatus('Deleted "' + ev.title + '".');
    }
  }

  async function handleSaveEvent(saved) {
    const isEdit = Boolean(modal && modal.mode === 'edit');
    setModal(null);
    if (!isEdit) {
      patch({ events: [...data.events, saved] });
      return;
    }
    patch({ events: data.events.map((e) => (e.id === saved.id ? saved : e)) });
    if (saved.source === 'google') {
      setGStatus('Saving your edit to Google Calendar…');
      try {
        await updateGoogleEvent(saved);
        setGStatus('Updated "' + saved.title + '" in the app and Google Calendar.');
      } catch (err) {
        setGStatus('Edit saved in the app, but Google did not accept it (' + err.message + '). It may revert on the next refresh — try Refresh while connected.');
      }
    }
  }

  function importICS(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseICS(String(reader.result || ''));
      if (parsed.length) patch({ events: [...data.events, ...parsed] });
      setGStatus('Imported ' + parsed.length + ' events from the .ics file.');
    };
    reader.readAsText(file);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={() => move(-1)} className="rounded-xl border border-[#DDD4EE] bg-white p-2 hover:border-[#7C3AED]"><ChevronLeft size={18} /></button>
        <h2 className="text-xl font-bold text-[#1F242D]">{monthName}</h2>
        <button onClick={() => move(1)} className="rounded-xl border border-[#DDD4EE] bg-white p-2 hover:border-[#7C3AED]"><ChevronRight size={18} /></button>
        <button onClick={() => { const n = new Date(); setCursor({ y: n.getFullYear(), m: n.getMonth() }); setSelectedDateStr(todayStr()); }} className="rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]">Today</button>
        <button onClick={() => setModal({ mode: 'add' })} className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">+ Add Event</button>
        <button onClick={() => setShowGoogle(!showGoogle)} className="inline-flex items-center gap-1 rounded-xl border border-[#DDD4EE] bg-white px-3 py-2 text-sm font-semibold text-[#2B2E38] hover:border-[#7C3AED]"><RefreshCw size={14} /> Connect Google Calendar</button>
      </div>

      {showGoogle && (
        <Card className="mb-4">
          <CardTitle icon={<Cloud className="text-[#7C3AED]" size={19} />}>Google Calendar — Live Sync</CardTitle>
          {gConnectedEmail ? (
            <p className="mb-3 text-sm text-[#4B5563]">Connected as <b>{gConnectedEmail}</b>. Refresh pulls your Google events in, and the “Send to Google Cal” button on any app event adds it straight to your Google Calendar.</p>
          ) : (
            <p className="mb-3 text-sm text-[#4B5563]">Sign in with Google and this calendar stays in sync — your Google events flow in, and app events can be pushed out. One-time only: paste your Google Client ID below; it stays saved on this device.</p>
          )}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input value={gClientId} onChange={(e) => saveClientId(e.target.value)} placeholder="Google Client ID (one-time setup)" className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
            <input value={gCalId} onChange={(e) => setGCalId(e.target.value)} placeholder="Calendar ID (primary)" className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!gConnectedEmail && (
              <button onClick={connectGoogle} className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">Connect Google Calendar</button>
            )}
            {gConnectedEmail && (
              <button onClick={() => fetchGoogle()} className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">Refresh events</button>
            )}
            {gConnectedEmail && (
              <button onClick={disconnectGoogle} className="rounded-xl border border-[#DDD4EE] bg-white px-3 py-2 text-sm font-semibold text-[#2B2E38] hover:border-[#7C3AED]">Disconnect</button>
            )}
            <button onClick={() => icsRef.current && icsRef.current.click()} className="inline-flex items-center gap-1 rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]"><Upload size={14} /> Import .ics file</button>
            <input ref={icsRef} type="file" accept=".ics,text/calendar" className="hidden" onChange={(e) => { if (e.target.files && e.target.files[0]) importICS(e.target.files[0]); }} />
          </div>
          {gStatus && <p className="mt-2 text-sm text-[#4B5563]">{gStatus}</p>}
          <p className="mt-1 text-xs text-[#6B7280]">No Client ID yet? It is a free key from Google Cloud Console — Muse can create it with you in about 10 minutes.</p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-2 grid grid-cols-7 text-center text-xs font-bold text-[#6B7280]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((d, idx) => {
              if (d === null) return <div key={idx} className="min-h-[86px] rounded-xl bg-[#FAF7FF]/60" />;
              const dateStr = ds(d);
              const evs = eventsOn(dateStr);
              const isSel = dateStr === selectedDateStr;
              const isToday = dateStr === todayStr();
              return (
                <button key={idx} onClick={() => setSelectedDateStr(dateStr)}
                  className={'min-h-[86px] rounded-xl border p-1.5 text-left align-top transition ' + (isSel ? 'border-[#7C3AED] bg-[#F3E8FF]' : 'border-[#DDD4EE] bg-white hover:border-[#7C3AED]')}>
                  <div className="flex items-center justify-between">
                    <span className={'text-sm font-bold ' + (isToday ? 'flex h-6 w-6 items-center justify-center rounded-full bg-[#7C3AED] text-white' : 'text-[#1F242D]')}>{d}</span>
                    {evs.length > 0 && <span className="rounded-full bg-[#2B2E38] px-1.5 text-[10px] font-bold text-white">{evs.length}</span>}
                  </div>
                  <div className="mt-1 space-y-1">
                    {evs.slice(0, 2).map((ev) => (
                      <div key={ev.id} className={'truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-white ' + (ev.source === 'google' ? 'bg-[#2B2E38]' : 'bg-[#7C3AED]')}>{ev.title}</div>
                    ))}
                    {evs.length > 2 && <div className="text-[11px] font-semibold text-[#5B21B6]">+{evs.length - 2} more</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardTitle icon={<CalendarDays className="text-[#7C3AED]" size={19} />}>Selected Day Agenda</CardTitle>
          <p className="mb-3 text-sm font-semibold text-[#5B21B6]">{fmtDateLong(selectedDateStr)}</p>
          <div className="space-y-3">
            {dayEvents.map((ev) => <EventCard key={ev.id} ev={ev} onSendGoogle={ev.source === 'google' ? undefined : (e) => pushToGoogle(e)} onEdit={(e) => setModal({ mode: 'edit', ev: e })} onDelete={(e) => deleteEvent(e)} />)}
            {dayEvents.length === 0 && <p className="text-sm text-[#6B7280]">Nothing on this day yet.</p>}
          </div>
        </Card>
      </div>
      {modal && (
        <AddEventModal activeUser={activeUser} initial={modal.mode === 'edit' ? modal.ev : null}
          onClose={() => setModal(null)} onSave={handleSaveEvent} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SHOPPING & HONEY-DO + SMARTCART                                     */
/* ------------------------------------------------------------------ */
function SmartCartSection({ onAddToList }) {
  const [store, setStore] = useState('All');
  const [query, setQuery] = useState('');
  const deals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SMARTCART_DEALS.filter((d) =>
      (store === 'All' || d.store === store) &&
      (!q || d.name.toLowerCase().includes(q) || (d.category || '').toLowerCase().includes(q))
    );
  }, [store, query]);
  const shown = deals.slice(0, 60);
  return (
    <Card className="mt-5">
      <CardTitle icon={<Store className="text-[#7C3AED]" size={19} />}
        right={<Pill>{SMARTCART_DEALS.length} deals from SmartCart</Pill>}>
        SmartCart — Store Deals
      </CardTitle>
      <p className="mb-3 text-sm text-[#4B5563]">Your SmartCart deals, folded in: Walmart Supercenter, Aldi, Food Lion & Lidl. Tap <b>+ List</b> to drop a deal onto the shared shopping list.</p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {['All', ...SMARTCART_STORES].map((s) => (
          <button key={s} onClick={() => setStore(s)}
            className={'rounded-full px-3 py-1.5 text-xs font-semibold ' + (store === s ? 'bg-[#7C3AED] text-white' : 'border border-[#DDD4EE] bg-white text-[#4B5563] hover:border-[#7C3AED]')}>
            {s}
          </button>
        ))}
        <div className="relative ml-auto">
          <Search size={14} className="absolute left-2.5 top-2.5 text-[#6B7280]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search deals…"
            className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] py-2 pl-8 pr-3 text-sm outline-none focus:border-[#7C3AED]" />
        </div>
      </div>
      {deals.length > shown.length && <p className="mb-2 text-xs text-[#6B7280]">Showing {shown.length} of {deals.length} — search or pick a store to narrow it down.</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((d, i) => (
          <div key={i} className="flex items-center gap-2 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#1F242D]">{d.name}</p>
              <p className="truncate text-xs text-[#6B7280]">{d.store}{d.unit ? ' • ' + d.unit : ''}{d.category ? ' • ' + d.category : ''}</p>
              <p className="text-xs text-[#6B7280]">{d.from ? ('Valid ' + fmtDate(d.from) + (d.to ? ' – ' + fmtDate(d.to) : '')) : 'Everyday price'}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#5B21B6]">{cents(d.sale)}</p>
              {d.reg && d.reg !== d.sale && <p className="text-xs text-[#6B7280] line-through">{cents(d.reg)}</p>}
            </div>
            <button onClick={() => onAddToList(d.name)} className="shrink-0 rounded-lg bg-[#7C3AED] px-2 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]">+ List</button>
          </div>
        ))}
        {shown.length === 0 && <p className="text-sm text-[#6B7280]">No deals match that search.</p>}
      </div>
    </Card>
  );
}

function ListsView({ data, activeUser, patch }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <CardTitle icon={<ShoppingCart className="text-[#7C3AED]" size={19} />}>Shared Shopping List</CardTitle>
          <ShoppingListBlock items={data.shopping} activeUser={activeUser}
            onAdd={(name, category) => patch({ shopping: [{ id: uid(), name, category, done: false, addedBy: activeUser }, ...data.shopping] })}
            onToggle={(id) => patch({ shopping: data.shopping.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
            onDelete={(id) => patch({ shopping: data.shopping.filter((i) => i.id !== id) })}
            onClearDone={() => patch({ shopping: data.shopping.filter((i) => !i.done) })} />
        </Card>
        <Card>
          <CardTitle icon={<Guitar className="text-[#2B2E38]" size={19} />}>Josh’s Honey-Do</CardTitle>
          <HoneyDoList title="" badge="Lead Guitar 🎸" darkBadge items={data.honeyJosh}
            onAdd={(text, priority) => patch({ honeyJosh: [{ id: uid(), text, priority, done: false }, ...data.honeyJosh] })}
            onToggle={(id) => patch({ honeyJosh: data.honeyJosh.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
            onDelete={(id) => patch({ honeyJosh: data.honeyJosh.filter((i) => i.id !== id) })} />
        </Card>
        <Card>
          <CardTitle icon={<Mic2 className="text-[#7C3AED]" size={19} />}>My Honey-Do</CardTitle>
          <HoneyDoList title="" badge="Lead Vocals 🎤" items={data.honeyYou}
            onAdd={(text, priority) => patch({ honeyYou: [{ id: uid(), text, priority, done: false }, ...data.honeyYou] })}
            onToggle={(id) => patch({ honeyYou: data.honeyYou.map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
            onDelete={(id) => patch({ honeyYou: data.honeyYou.filter((i) => i.id !== id) })} />
        </Card>
      </div>
      <SmartCartSection onAddToList={(name) => patch({ shopping: [{ id: uid(), name, category: 'Groceries', done: false, addedBy: activeUser }, ...data.shopping] })} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FINANCES                                                            */
/* ------------------------------------------------------------------ */
function FinancesView({ data, activeUser, patch }) {
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [paidBy, setPaidBy] = useState(activeUser);
  const spent = data.expenses.filter((e) => e.category !== 'Savings').reduce((s, e) => s + e.amount, 0);
  const saved = data.expenses.filter((e) => e.category === 'Savings').reduce((s, e) => s + e.amount, 0) + data.savingsBoosts;
  const chartData = EXPENSE_CATEGORIES.map((c) => ({
    name: c,
    amount: data.expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0)
  }));
  const BAR_COLORS = { 'Music Gear': '#2B2E38', 'Groceries': '#7C3AED', 'Home & Bills': '#9333EA', 'Date Night': '#DB2777', 'Savings': '#5B21B6' };

  function addExpense() {
    const amt = parseFloat(amount);
    if (!label.trim() || isNaN(amt)) return;
    patch({ expenses: [{ id: uid(), label: label.trim(), category, amount: amt, paidBy, date: todayStr() }, ...data.expenses] });
    setLabel(''); setAmount('');
  }

  return (
    <div>
      <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card>
          <p className="flex items-center gap-1 text-xs font-semibold text-[#6B7280]"><DollarSign size={13} /> MONTHLY BUDGET</p>
          <p className="mt-1 text-3xl font-bold text-[#1F242D]">{money(data.budget)}</p>
          <p className="text-sm text-[#4B5563]">Spent {money(spent)} • Remaining {money(data.budget - spent)}</p>
        </Card>
        <Card>
          <p className="flex items-center gap-1 text-xs font-semibold text-[#6B7280]"><Wallet size={13} /> TOTAL SPENT</p>
          <p className="mt-1 text-3xl font-bold text-[#1F242D]">{money(spent)}</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#EDE9FE]">
            <div className="h-full rounded-full bg-[#2B2E38]" style={{ width: Math.min(100, (spent / data.budget) * 100) + '%' }} />
          </div>
        </Card>
        <Card>
          <p className="flex items-center gap-1 text-xs font-semibold text-[#6B7280]"><PiggyBank size={13} /> SAVINGS GOAL</p>
          <p className="mt-1 text-3xl font-bold text-[#5B21B6]">{money(saved)} <span className="text-base font-semibold text-[#6B7280]">/ {money(data.savingsGoal)}</span></p>
          <p className="text-sm text-[#4B5563]">{data.savingsGoalName}</p>
          <button onClick={() => patch({ savingsBoosts: data.savingsBoosts + 250 })} className="mt-2 rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">+ Add $250 Savings Boost</button>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle icon={<Wallet className="text-[#7C3AED]" size={19} />}>Spending by Category</CardTitle>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => '$' + v} />
                <Tooltip formatter={(v) => money(v)} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {chartData.map((d) => <Cell key={d.name} fill={BAR_COLORS[d.name] || '#7C3AED'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardTitle icon={<DollarSign className="text-[#7C3AED]" size={19} />}>Shared Expense Logger</CardTitle>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="What was it?" className="col-span-2 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
            <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="0" step="0.01" placeholder="Amount $" className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#DDD4EE] bg-white px-2 py-2 text-sm">
              {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} className="rounded-xl border border-[#DDD4EE] bg-white px-2 py-2 text-sm">
              <option>You</option><option>Josh</option>
            </select>
            <button onClick={addExpense} className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">Log expense</button>
          </div>
          <h4 className="mb-2 text-sm font-bold text-[#1F242D]">Recent Transactions</h4>
          <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {data.expenses.map((e) => (
              <li key={e.id} className="flex items-center gap-2 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1F242D]">{e.label}</p>
                  <p className="text-xs text-[#6B7280]">{e.category} • paid by {e.paidBy} • {fmtDate(e.date)}</p>
                </div>
                <span className="text-sm font-bold text-[#5B21B6]">{money(e.amount)}</span>
                <button onClick={() => patch({ expenses: data.expenses.filter((x) => x.id !== e.id) })} className="text-[#6B7280] hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button>
              </li>
            ))}
            {data.expenses.length === 0 && <li className="text-sm text-[#6B7280]">No transactions yet.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DOCS VAULT                                                          */
/* ------------------------------------------------------------------ */
function VaultView({ data, patch, folder, setFolder }) {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [docName, setDocName] = useState('');
  const [docDesc, setDocDesc] = useState('');
  const [docImage, setDocImage] = useState(null);

  function onFile(file) {
    const reader = new FileReader();
    reader.onload = () => setDocImage(String(reader.result));
    reader.readAsDataURL(file);
  }
  function addDoc() {
    if (!docName.trim()) return;
    patch({ documents: [{ id: uid(), folder, name: docName.trim(), desc: docDesc.trim(), image: docImage, date: todayStr() }, ...data.documents] });
    setDocName(''); setDocDesc(''); setDocImage(null); setShowAdd(false);
  }

  if (!folder) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {FOLDERS.map((f) => {
          const docs = data.documents.filter((d) => d.folder === f.id);
          return (
            <button key={f.id} onClick={() => setFolder(f.id)} className="rounded-2xl border border-[#DDD4EE] bg-white p-6 text-left shadow-sm hover:border-[#7C3AED]">
              <div className="flex items-start justify-between">
                <span className="text-4xl">{f.icon}</span>
                <span className="rounded-full bg-[#2B2E38] px-2.5 py-0.5 text-xs font-bold text-white">{docs.length} files</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#1F242D]">{f.name}</h3>
              <p className="text-sm text-[#6B7280]">{f.desc}</p>
              <div className="mt-3 flex gap-2">
                {docs.slice(0, 3).map((d) => <img key={d.id} src={d.image || svgDocPreview(d.name)} alt="" className="h-12 w-12 rounded-lg border border-[#DDD4EE] object-cover" />)}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  const f = FOLDERS.find((x) => x.id === folder);
  const docs = data.documents.filter((d) => d.folder === folder);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setFolder(null)} className="rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]">← All Folders</button>
        <span className="text-sm text-[#6B7280]">Docs Vault &gt; <b className="text-[#1F242D]">{f.name}</b></span>
        <div className="ml-2 flex flex-wrap gap-1.5">
          {FOLDERS.map((x) => (
            <button key={x.id} onClick={() => setFolder(x.id)} className={'rounded-full px-2.5 py-1 text-xs font-semibold ' + (x.id === folder ? 'bg-[#7C3AED] text-white' : 'border border-[#DDD4EE] bg-white text-[#4B5563] hover:border-[#7C3AED]')}>{x.icon} {x.name}</button>
          ))}
        </div>
        <button onClick={() => setShowAdd(true)} className="ml-auto rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">+ Add File</button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {docs.map((d) => (
          <button key={d.id} onClick={() => setSelectedDocument(d)} className="overflow-hidden rounded-2xl border border-[#DDD4EE] bg-white text-left shadow-sm hover:border-[#7C3AED]">
            <img src={d.image || svgDocPreview(d.name)} alt="" className="h-36 w-full object-cover" />
            <div className="p-3">
              <p className="truncate text-sm font-bold text-[#1F242D]">{d.name}</p>
              <p className="truncate text-xs text-[#6B7280]">{d.desc || 'No description'}</p>
              <p className="text-xs text-[#6B7280]">Added {fmtDate(d.date)}</p>
            </div>
          </button>
        ))}
        {docs.length === 0 && <p className="text-sm text-[#6B7280]">This folder is empty — add the first file.</p>}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdd(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold">Add File — {f.name}</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} /></button>
            </div>
            <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name" className="mb-2 w-full rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
            <input value={docDesc} onChange={(e) => setDocDesc(e.target.value)} placeholder="Description (optional)" className="mb-2 w-full rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
            <label className="mb-3 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#7C3AED] bg-[#FAF7FF] px-3 py-3 text-sm font-semibold text-[#5B21B6]">
              <ImageIcon size={16} /> {docImage ? 'Photo/scan attached ✓' : 'Upload a photo or scan (optional)'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files && e.target.files[0]) onFile(e.target.files[0]); }} />
            </label>
            <p className="mb-3 text-xs text-[#6B7280]">No photo? We’ll generate a clean document preview card automatically.</p>
            <button onClick={addDoc} className="w-full rounded-xl bg-[#7C3AED] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]">Add to {f.name}</button>
          </div>
        </div>
      )}

      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedDocument(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold">{selectedDocument.name}</h3>
              <button onClick={() => setSelectedDocument(null)}><X size={20} /></button>
            </div>
            <img src={selectedDocument.image || svgDocPreview(selectedDocument.name)} alt="" className="w-full rounded-xl border border-[#DDD4EE] object-contain" />
            <p className="mt-3 text-sm text-[#4B5563]">{selectedDocument.desc || 'No description'}</p>
            <p className="text-xs text-[#6B7280]">{f.name} • Added {fmtDate(selectedDocument.date)}</p>
            <button onClick={() => { patch({ documents: data.documents.filter((d) => d.id !== selectedDocument.id) }); setSelectedDocument(null); }}
              className="mt-3 inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"><Trash2 size={14} /> Delete document</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LOVE NOTES                                                          */
/* ------------------------------------------------------------------ */
function LoveNotesView({ data, activeUser, patch }) {
  const other = activeUser === 'You' ? 'Josh' : 'You';
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState(MOODS[0]);
  function post() {
    if (!message.trim()) return;
    patch({ loveNotes: [{ id: uid(), from: activeUser, to: other, message: message.trim(), mood: mood.label, emoji: mood.emoji, date: new Date().toISOString() }, ...data.loveNotes] });
    setMessage('');
  }
  return (
    <div>
      <Card className="mb-5">
        <CardTitle icon={<Heart className="text-[#7C3AED]" size={19} />}>Write a Love Note</CardTitle>
        <p className="mb-2 text-sm text-[#4B5563]">From <b>{activeUser}</b> → <b>{other}</b></p>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Tell them the thing…"
          className="w-full rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        <div className="mt-2 flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button key={m.label} onClick={() => setMood(m)}
              className={'rounded-full px-3 py-1.5 text-xs font-semibold ' + (mood.label === m.label ? 'bg-[#7C3AED] text-white' : 'bg-[#F3E8FF] text-[#5B21B6] hover:bg-[#EDE9FE]')}>
              {m.label} {m.emoji}
            </button>
          ))}
        </div>
        <button onClick={post} className="mt-3 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]">Pin it to the board 💌</button>
      </Card>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {data.loveNotes.map((n) => (
          <div key={n.id} className="break-inside-avoid rounded-2xl border border-[#DDD4EE] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">{n.emoji}</span>
              <Pill>{n.mood}</Pill>
              <button onClick={() => patch({ loveNotes: data.loveNotes.filter((x) => x.id !== n.id) })} className="ml-auto text-[#6B7280] hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button>
            </div>
            <p className="leading-relaxed text-[#1F242D]">“{n.message}”</p>
            <p className="mt-2 text-xs text-[#6B7280]">From {n.from} → {n.to} • {new Date(n.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
          </div>
        ))}
        {data.loveNotes.length === 0 && <p className="text-sm text-[#6B7280]">No notes yet.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MODALS                                                              */
/* ------------------------------------------------------------------ */
function AddEventModal({ activeUser, onClose, onSave, initial }) {
  const [title, setTitle] = useState(initial ? initial.title || '' : '');
  const [date, setDate] = useState(initial ? initial.date || todayStr() : todayStr());
  const [time, setTime] = useState(initial ? initial.time || '' : '');
  const [category, setCategory] = useState(initial ? initial.category || 'Music & Jam' : 'Music & Jam');
  const [notes, setNotes] = useState(initial ? initial.notes || '' : '');
  const [image, setImage] = useState(initial ? initial.image || 'stage' : 'stage');
  function onFile(file) {
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold">{initial ? 'Edit Event' : 'Add Event'}</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title" className="mb-2 w-full rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        <div className="mb-2 grid grid-cols-2 gap-2">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
          <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Time (e.g. 7:00 PM)" className="rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="mb-2 w-full rounded-xl border border-[#DDD4EE] bg-white px-3 py-2 text-sm">
          {EVENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notes (optional)" className="mb-3 w-full rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm outline-none focus:border-[#7C3AED]" />
        <p className="mb-2 text-xs font-bold text-[#4B5563]">PHOTO</p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {PHOTO_PRESETS.map((p) => (
            <button key={p.id} onClick={() => setImage(p.id)} className={'flex h-16 items-center justify-center rounded-xl text-2xl ' + (image === p.id ? 'ring-2 ring-[#7C3AED] ring-offset-2' : '')} style={{ background: p.grad }} title={p.label}>{p.emoji}</button>
          ))}
        </div>
        <label className="mb-4 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#7C3AED] bg-[#FAF7FF] px-3 py-3 text-sm font-semibold text-[#5B21B6]">
          <Upload size={16} /> {image.startsWith('data:') ? 'Custom photo attached ✓' : '…or upload a photo from this device'}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files && e.target.files[0]) onFile(e.target.files[0]); }} />
        </label>
        <button onClick={() => { if (title.trim()) onSave({ ...(initial || {}), id: initial ? initial.id : uid(), title: title.trim(), date, time: time.trim(), category, notes: notes.trim(), image, addedBy: initial ? initial.addedBy : activeUser, source: initial ? initial.source : 'us' }); }}
          className="w-full rounded-xl bg-[#7C3AED] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]">{initial ? 'Save Changes' : 'Add Event'}</button>
      </div>
    </div>
  );
}

const ENV_TEMPLATE = 'VITE_APP_ID="us-nocturne-assistant"\nVITE_FIREBASE_API_KEY=""\nVITE_FIREBASE_AUTH_DOMAIN=""\nVITE_FIREBASE_PROJECT_ID=""\nVITE_FIREBASE_STORAGE_BUCKET=""\nVITE_FIREBASE_MESSAGING_SENDER_ID=""\nVITE_FIREBASE_APP_ID=""\nVITE_GOOGLE_CALENDAR_API_KEY=""\nVITE_GOOGLE_CLIENT_ID=""';

function CloudAndGitHubModal({ spaceCode, onSwitchSpace, data, firebaseReady, onClose }) {
  const [code, setCode] = useState(spaceCode);
  const [copied, setCopied] = useState('');
  function copyText(text, what) {
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(''), 1600);
  }
  function downloadBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'us-household-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold"><Cloud className="text-[#7C3AED]" size={20} /> Cloud Sync & Settings</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        <p className="mb-1 text-sm font-bold text-[#1F242D]">Shared Household Space Code</p>
        <p className="mb-2 text-xs text-[#6B7280]">Both partners use the same code to open the same household space. Add <code>?space=CODE</code> to the URL, or switch here. Data syncs live between tabs on this device; add Firebase keys (below) for true phone-to-phone cloud sync.</p>
        <div className="mb-4 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="min-w-0 flex-1 rounded-xl border border-[#DDD4EE] bg-[#FAF7FF] px-3 py-2 text-sm font-semibold outline-none focus:border-[#7C3AED]" />
          <button onClick={() => copyText(spaceCode, 'code')} className="inline-flex items-center gap-1 rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]"><Copy size={14} /> {copied === 'code' ? 'Copied!' : 'Copy'}</button>
          <button onClick={() => { if (code.trim()) onSwitchSpace(code.trim()); }} className="rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]">Switch</button>
        </div>

        <p className="mb-1 text-sm font-bold text-[#1F242D]">Sync status</p>
        <p className="mb-4 text-sm text-[#4B5563]">{firebaseReady ? 'Firebase keys detected — Firestore sync is ready to wire in.' : 'Local sync active (localStorage + cross-tab). Firebase keys not set yet.'}</p>

        <p className="mb-1 text-sm font-bold text-[#1F242D]">Backup</p>
        <button onClick={downloadBackup} className="mb-4 inline-flex items-center gap-1 rounded-xl bg-[#2B2E38] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1E2028]"><Download size={14} /> Download full .json backup</button>

        <p className="mb-1 text-sm font-bold text-[#1F242D]">Deployment .env template</p>
        <p className="mb-2 text-xs text-[#6B7280]">For GitHub / Vercel / Netlify environment variables.</p>
        <pre className="no-scrollbar mb-2 overflow-x-auto rounded-xl bg-[#2B2E38] p-3 text-[11px] leading-relaxed text-[#EDE9FE]">{ENV_TEMPLATE}</pre>
        <button onClick={() => copyText(ENV_TEMPLATE, 'env')} className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"><Copy size={14} /> {copied === 'env' ? 'Copied!' : 'Copy .env template'}</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* APP                                                                 */
/* ------------------------------------------------------------------ */
export default function App() {
  const [spaceCode, setSpaceCode] = useState(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('space');
      if (q) return q.toUpperCase();
      const saved = localStorage.getItem('us_nocturne_space_code');
      if (saved) return saved;
    } catch (e) { /* noop */ }
    return DEFAULT_SPACE;
  });
  const [data, setData] = useState(() => loadSpace(spaceCode));
  const [activeUser, setActiveUser] = useState(() => {
    try { return localStorage.getItem('us_nocturne_active_user') || 'You'; } catch (e) { return 'You'; }
  });
  const [activeTab, setActiveTab] = useState('hub');
  const [vaultFolder, setVaultFolder] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [firebaseReady] = useState(() => Boolean(getEnv('VITE_FIREBASE_API_KEY') && getEnv('VITE_FIREBASE_PROJECT_ID')));

  /* persist on every change */
  useEffect(() => {
    try { localStorage.setItem(storageKey(spaceCode), JSON.stringify(data)); } catch (e) { /* noop */ }
  }, [data, spaceCode]);

  /* live cross-tab sync */
  useEffect(() => {
    function onStorage(e) {
      if (e.key === storageKey(spaceCode) && e.newValue) {
        try { setData(JSON.parse(e.newValue)); } catch (err) { /* noop */ }
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [spaceCode]);

  useEffect(() => {
    try { localStorage.setItem('us_nocturne_active_user', activeUser); } catch (e) { /* noop */ }
  }, [activeUser]);

  const patch = (partial) => setData((d) => ({ ...d, ...partial }));

  function switchSpace(code) {
    const c = code.toUpperCase();
    try { localStorage.setItem('us_nocturne_space_code', c); } catch (e) { /* noop */ }
    setSpaceCode(c);
    setData(loadSpace(c));
    setShowSettings(false);
  }

  const tabs = [
    { id: 'hub', label: 'Main HUB', icon: <Sparkles size={15} /> },
    { id: 'calendar', label: 'Family Calendar', icon: <CalendarDays size={15} /> },
    { id: 'lists', label: 'Shopping & Honey-Do', icon: <ListChecks size={15} /> },
    { id: 'finances', label: 'Our Finances', icon: <Wallet size={15} /> },
    { id: 'vault', label: 'Docs Vault', icon: <FolderLock size={15} /> },
    { id: 'lovenotes', label: 'Love Notes', icon: <Heart size={15} /> }
  ];

  return (
    <div className="min-h-screen bg-[#F4F0FA] text-[#1F242D]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#DDD4EE] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-white" style={{ background: 'linear-gradient(135deg,#7C3AED,#2B2E38)' }}>🎤🎸</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-black tracking-tight">Us</span>
                <Pill>Us • Lavender & Slate</Pill>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7C3AED] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7C3AED]" />
                  </span>
                  Synced • Live
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-sm text-[#4B5563]">Welcome home, Josh & You <Guitar size={14} className="text-[#2B2E38]" /> <Mic2 size={14} className="text-[#7C3AED]" /></p>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button onClick={() => setShowSettings(true)} className="rounded-full border border-[#DDD4EE] bg-white px-3 py-1.5 text-xs font-bold text-[#2B2E38] hover:border-[#7C3AED]">Space: {spaceCode}</button>
            <div className="flex items-center gap-1 rounded-full border border-[#DDD4EE] bg-[#FAF7FF] p-1">
              <span className="pl-2 text-xs font-semibold text-[#6B7280]">Acting as:</span>
              <button onClick={() => setActiveUser('You')} className={'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ' + (activeUser === 'You' ? 'bg-[#7C3AED] text-white' : 'text-[#4B5563]')}><Mic2 size={12} /> You</button>
              <button onClick={() => setActiveUser('Josh')} className={'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ' + (activeUser === 'Josh' ? 'bg-[#2B2E38] text-white' : 'text-[#4B5563]')}><Guitar size={12} /> Josh</button>
            </div>
            <button onClick={() => setShowSettings(true)} className="rounded-full border border-[#DDD4EE] bg-white p-2 hover:border-[#7C3AED]" aria-label="Settings"><Settings size={17} /></button>
            <button onClick={() => setShowAddEvent(true)} className="inline-flex items-center gap-1 rounded-full bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"><Plus size={15} /> Add Event</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 no-scrollbar">
          {tabs.map((t) => {
            const isLove = t.id === 'lovenotes';
            const active = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ' +
                  (active
                    ? (isLove ? 'bg-[#9333EA] text-white' : 'bg-[#2B2E38] text-white')
                    : (isLove ? 'bg-[#F3E8FF] text-[#5B21B6] hover:bg-[#EDE9FE]' : 'bg-white text-[#4B5563] border border-[#DDD4EE] hover:border-[#7C3AED]'))}>
                {t.icon} {t.label}
                {isLove && <span className={'rounded-full px-1.5 text-[11px] font-bold ' + (active ? 'bg-white text-[#9333EA]' : 'bg-[#9333EA] text-white')}>{data.loveNotes.length}</span>}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5">
        {activeTab === 'hub' && (
          <HubView data={data} activeUser={activeUser} patch={patch}
            go={setActiveTab} openFolder={(f) => { setVaultFolder(f); setActiveTab('vault'); }} />
        )}
        {activeTab === 'calendar' && (
          <CalendarView data={data} patch={patch} activeUser={activeUser} />
        )}
        {activeTab === 'lists' && <ListsView data={data} activeUser={activeUser} patch={patch} />}
        {activeTab === 'finances' && <FinancesView data={data} activeUser={activeUser} patch={patch} />}
        {activeTab === 'vault' && <VaultView data={data} patch={patch} folder={vaultFolder} setFolder={setVaultFolder} />}
        {activeTab === 'lovenotes' && <LoveNotesView data={data} activeUser={activeUser} patch={patch} />}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-6 text-center text-xs text-[#6B7280]">
        Us — Shared Personal Assistant • Space {spaceCode} • {firebaseReady ? 'Firebase connected' : 'Local sync'} • Made with 🖤 for Josh & You
      </footer>

      {showSettings && (
        <CloudAndGitHubModal spaceCode={spaceCode} onSwitchSpace={switchSpace} data={data} firebaseReady={firebaseReady} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
