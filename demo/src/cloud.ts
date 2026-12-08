import { createClient } from '@supabase/supabase-js'
import { isCategory, type Item } from './model'

// Optional accounts. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to turn them on.
// The anon key is designed to be public; row-level security (supabase/schema.sql) keeps each closet private.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const client = url && anonKey ? createClient(url, anonKey) : null
export const accountsEnabled = !!client

export type User = { id: string, email: string }
const TABLE = 'closet_items'

export function onUserChange(cb: (u: User | null) => void) {
  // Supabase advises against awaiting its own calls inside this callback, so hand off to the next tick.
  client?.auth.onAuthStateChange((_event, session) => {
    const u = session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null
    setTimeout(() => cb(u), 0)
  })
}

export async function signIn(email: string, password: string) {
  const { error } = await client!.auth.signInWithPassword({ email, password })
  if (error) throw error
}

/** Returns true when the project requires the user to confirm their email before signing in. */
export async function signUp(email: string, password: string) {
  const { data, error } = await client!.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } })
  if (error) throw error
  return !data.session
}

export async function signOut() { await client?.auth.signOut() }

export async function fetchCloset(): Promise<Item[]> {
  const { data, error } = await client!.from(TABLE).select('id,name,category,photo').order('created_at')
  if (error) throw error
  return (data ?? []).filter(r => isCategory(r.category))
    .map(r => ({ id: r.id, name: r.name, category: r.category, ...(r.photo ? { photo: r.photo } : {}) }))
}

export async function upsertItems(userId: string, items: Item[]) {
  const rows = items.map(i => ({ user_id: userId, id: i.id, name: i.name, category: i.category, photo: i.photo ?? null, updated_at: new Date().toISOString() }))
  const { error } = await client!.from(TABLE).upsert(rows, { onConflict: 'user_id,id' })
  if (error) throw error
}

export async function deleteItems(userId: string, ids: string[]) {
  const { error } = await client!.from(TABLE).delete().eq('user_id', userId).in('id', ids)
  if (error) throw error
}
