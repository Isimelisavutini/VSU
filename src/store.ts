import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type { VsuState } from './types';
import { seedState } from './seed';

const KEY = 'vsu-state-v1';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase: SupabaseClient | null = url && anon ? createClient(url, anon) : null;

function loadLocal(): VsuState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VsuState;
      if (parsed?.version === 1) return { ...seedState(), ...parsed, settings: { ...seedState().settings, ...parsed.settings } };
    }
  } catch { /* storage unavailable */ }
  return seedState();
}

export type SyncStatus = 'local' | 'signed-out' | 'loading' | 'saved' | 'saving' | 'error';

export function useVsuStore() {
  const [state, setStateRaw] = useState<VsuState>(loadLocal);
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<SyncStatus>(supabase ? 'signed-out' : 'local');
  const loadedRemote = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  // Auth
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // Load remote copy after sign-in
  useEffect(() => {
    if (!supabase || !session) { loadedRemote.current = false; if (supabase) setSync('signed-out'); return; }
    setSync('loading');
    supabase.from('vsu_state').select('data').eq('user_id', session.user.id).maybeSingle().then(async ({ data, error }) => {
      if (error) { setSync('error'); return; }
      if (data?.data?.version === 1) setStateRaw(data.data as VsuState);
      else await supabase!.from('vsu_state').upsert({ user_id: session.user.id, data: state });
      loadedRemote.current = true;
      setSync('saved');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const setState = useCallback((fn: (s: VsuState) => VsuState) => {
    setStateRaw((prev) => fn(prev));
  }, []);

  // Persist
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
    if (!supabase || !session || !loadedRemote.current) return;
    setSync('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const { error } = await supabase!.from('vsu_state').upsert({ user_id: session.user.id, data: state, updated_at: new Date().toISOString() });
      setSync(error ? 'error' : 'saved');
    }, 800);
  }, [state, session]);

  const signIn = () => supabase?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
  const signOut = () => supabase?.auth.signOut();

  return { state, setState, replaceState: setStateRaw, session, sync, signIn, signOut, cloud: !!supabase };
}

export type Store = ReturnType<typeof useVsuStore>;
