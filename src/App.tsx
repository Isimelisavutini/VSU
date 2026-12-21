import { useEffect, useState } from 'react';
import { useVsuStore } from './store';
import { Compliance, Crm, Dashboard, Expenses, Investors, Plan, Revenue, SettingsPage } from './pages';

const TABS = [
  ['dashboard', 'Dashboard'],
  ['expenses', 'Expenses'],
  ['revenue', 'Revenue'],
  ['crm', 'CRM'],
  ['plan', 'Business plan'],
  ['investors', 'Investors'],
  ['roc', 'ROC checklist'],
  ['settings', 'Settings'],
] as const;
type Tab = (typeof TABS)[number][0];

const fromHash = (): Tab => {
  const h = window.location.hash.slice(1);
  return (TABS.find(([k]) => k === h)?.[0] ?? 'dashboard') as Tab;
};

export default function App() {
  const store = useVsuStore();
  const [tab, setTab] = useState<Tab>(fromHash);
  useEffect(() => {
    const on = () => setTab(fromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (t: string) => { window.location.hash = t; };
  const syncLabel = { local: 'Saved in this browser', 'signed-out': 'Not signed in', loading: 'Loading…', saving: 'Saving…', saved: 'Saved', error: 'Save failed' }[store.sync];

  return (
    <div className="app">
      <header className="top noprint">
        <div className="brand"><span className="logo">VSU</span><span>{store.state.settings.companyName} business office</span></div>
        <nav>{TABS.map(([k, label]) => <a key={k} href={`#${k}`} className={tab === k ? 'on' : ''}>{label}</a>)}</nav>
        <div className="account">
          <span className={`sync ${store.sync}`}>{syncLabel}</span>
          {store.cloud && (store.session
            ? <button onClick={store.signOut}>Sign out</button>
            : <button onClick={store.signIn}>Sign in with Google</button>)}
        </div>
      </header>
      <main>
        {tab === 'dashboard' && <Dashboard store={store} go={go} />}
        {tab === 'expenses' && <Expenses store={store} />}
        {tab === 'revenue' && <Revenue store={store} />}
        {tab === 'crm' && <Crm store={store} />}
        {tab === 'plan' && <Plan store={store} />}
        {tab === 'investors' && <Investors store={store} />}
        {tab === 'roc' && <Compliance store={store} />}
        {tab === 'settings' && <SettingsPage store={store} />}
      </main>
    </div>
  );
}
