import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'
import { defaultState, getState, resetState, subscribe, type State } from './store'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error'

type CloudSnapshot = {
  user: User | null
  loading: boolean
  syncStatus: SyncStatus
  syncError: string | null
  lastSyncedAt: number | null
}

let snapshot: CloudSnapshot = {
  user: null,
  loading: isSupabaseConfigured,
  syncStatus: 'idle',
  syncError: null,
  lastSyncedAt: null,
}

const listeners = new Set<() => void>()
let initialized = false
let applyingRemote = false
let pushTimer: ReturnType<typeof setTimeout> | null = null

function updateSnapshot(patch: Partial<CloudSnapshot>) {
  snapshot = { ...snapshot, ...patch }
  listeners.forEach((l) => l())
}

async function pushStateToCloud(userId: string): Promise<boolean> {
  if (!supabase) return false
  updateSnapshot({ syncStatus: 'syncing', syncError: null })
  const { error } = await supabase
    .from('user_states')
    .upsert({ user_id: userId, state: getState() }, { onConflict: 'user_id' })

  if (error) {
    updateSnapshot({ syncStatus: 'error', syncError: error.message })
    return false
  }
  updateSnapshot({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() })
  return true
}

async function pullOrSeedCloudState(userId: string) {
  if (!supabase) return
  updateSnapshot({ syncStatus: 'syncing', syncError: null })
  const { data, error } = await supabase
    .from('user_states')
    .select('state, updated_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    updateSnapshot({ syncStatus: 'error', syncError: error.message })
    return
  }

  const remoteState = data?.state as Partial<State> | undefined
  if (remoteState && remoteState.version === 1) {
    applyingRemote = true
    try {
      resetState({ ...defaultState(), ...remoteState })
    } finally {
      applyingRemote = false
    }
    updateSnapshot({ syncStatus: 'synced', syncError: null, lastSyncedAt: Date.now() })
    return
  }

  // First time signing in on a new account: upload existing local progress.
  await pushStateToCloud(userId)
}

function initCloudSync() {
  if (initialized || !supabase) return
  initialized = true

  supabase.auth.getSession().then(({ data }) => {
    const user = data.session?.user ?? null
    updateSnapshot({ user, loading: false })
    if (user) void pullOrSeedCloudState(user.id)
  })

  supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user ?? null
    updateSnapshot({ user, loading: false })
    if (event === 'SIGNED_IN' && user) {
      void pullOrSeedCloudState(user.id)
    } else if (event === 'SIGNED_OUT') {
      if (pushTimer) clearTimeout(pushTimer)
      updateSnapshot({ syncStatus: 'idle', syncError: null, lastSyncedAt: null })
    }
  })

  subscribe(() => {
    if (applyingRemote || !snapshot.user) return
    const userId = snapshot.user.id
    if (pushTimer) clearTimeout(pushTimer)
    pushTimer = setTimeout(() => {
      void pushStateToCloud(userId)
    }, 1500)
  })
}

export function useCloudSync() {
  const [snap, setSnap] = useState<CloudSnapshot>(snapshot)

  useEffect(() => {
    initCloudSync()
    setSnap(snapshot)
    const listener = () => setSnap(snapshot)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  return {
    ...snap,
    configured: isSupabaseConfigured,
    async signIn(email: string, password: string) {
      if (!supabase) return { error: 'Supabase is not configured.' }
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      return { error: error?.message ?? null }
    },
    async signUp(email: string, password: string) {
      if (!supabase) return { error: 'Supabase is not configured.' }
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
      return { error: error?.message ?? null, needsConfirmation: !error && !data.session }
    },
    async signInWithGoogle() {
      if (!supabase) return { error: 'Supabase is not configured.' }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      })
      return { error: error?.message ?? null }
    },
    async signOut() {
      if (!supabase) return
      await supabase.auth.signOut()
    },
    async syncNow() {
      if (!snapshot.user) return false
      return pushStateToCloud(snapshot.user.id)
    },
  }
}
