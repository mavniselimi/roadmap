/* ==================================================================
   progress-store.js — tiny Supabase-backed store for the
   collaborative progress overlay (table: public.roadmap_progress).

   This is the ONLY file that talks to Supabase. The DAG viewer
   (app.js) uses just the small API below, so the viewer never
   depends on database implementation details:

     ProgressStore.isConfigured()  -> bool (config.js has usable values)
     ProgressStore.isAvailable()   -> bool (configured AND supabase-js loaded)
     ProgressStore.loadProgress()  -> Promise<row[]>
     ProgressStore.upsertProgress(nodeId, status, note, updatedBy)
                                   -> Promise<row>
     ProgressStore.subscribeToProgressChanges(onRow)
                                   -> void  (INSERT + UPDATE realtime events)
     ProgressStore.unsubscribe()   -> void
     ProgressStore.onConnectionChange(cb)
                                   -> void  cb('unconfigured'|'connecting'|
                                              'live'|'reconnecting'|
                                              'offline'|'error')
     ProgressStore.getConnectionState() -> current state string

   A "row" is: { node_id, progress_status, note, updated_by, updated_at }

   SECURITY: this file uses ONLY the public anon key from
   assets/config.js. There is no authentication in this project — a
   deliberate choice for a small private two-person board (see
   README.md / DEPLOYMENT.md). Anyone with the board URL + anon key
   could modify progress; RLS still limits operations to
   SELECT / INSERT / UPDATE. NEVER put a service_role key anywhere
   in frontend code.
   ================================================================== */
(() => {
  'use strict';

  const TABLE = 'roadmap_progress';
  const VALID_STATUSES = ['todo', 'in_progress', 'blocked', 'done'];
  const NOTE_MAX = 2000;
  const NAME_MAX = 80;

  let client = null;
  let channel = null;
  let connectionState = 'unconfigured';
  const connectionListeners = [];

  function config() {
    return (typeof window !== 'undefined' && window.ROADMAP_CONFIG) || {};
  }

  // "Configured" = config.js exists and holds plausible real values
  // (not empty, not the YOUR-… placeholders from config.example.js).
  function isConfigured() {
    const url = String(config().supabaseUrl || '').trim();
    const key = String(config().supabaseAnonKey || '').trim();
    if (!/^https?:\/\/.+/i.test(url)) return false;
    if (key.length < 20) return false;
    if (url.includes('YOUR-') || key.includes('YOUR-')) return false;
    return true;
  }

  // "Available" additionally requires the supabase-js library to have
  // loaded (it comes from a CDN; if that fails the static viewer must
  // keep working, just without the collaborative layer).
  function isAvailable() {
    return isConfigured() && typeof window.supabase?.createClient === 'function';
  }

  function getClient() {
    if (!isAvailable()) return null;
    if (!client) {
      client = window.supabase.createClient(
        String(config().supabaseUrl).trim(),
        String(config().supabaseAnonKey).trim(),
        { auth: { persistSession: false } } // no auth/session in this project
      );
    }
    return client;
  }

  function setConnectionState(next) {
    if (connectionState === next) return;
    connectionState = next;
    connectionListeners.forEach((cb) => {
      try { cb(next); } catch (_) { /* listener errors must not break the store */ }
    });
  }

  // Defensive: the board has no auth, so never trust that rows coming
  // back from the database are shaped the way we expect.
  function sanitizeRow(row) {
    if (!row || typeof row.node_id !== 'string' || !row.node_id) return null;
    if (!VALID_STATUSES.includes(row.progress_status)) return null;
    return {
      node_id: row.node_id,
      progress_status: row.progress_status,
      note: typeof row.note === 'string' ? row.note.slice(0, NOTE_MAX) : '',
      updated_by: typeof row.updated_by === 'string' ? row.updated_by.slice(0, NAME_MAX) : '',
      updated_at: typeof row.updated_at === 'string' ? row.updated_at : null,
    };
  }

  async function loadProgress() {
    const db = getClient();
    if (!db) throw new Error('Progress store is not configured');
    // The board is capped by the roadmap itself (~386 nodes), so a
    // single select comfortably fetches everything.
    const { data, error } = await db.from(TABLE).select('*').limit(1000);
    if (error) throw new Error(error.message || 'Supabase select failed');
    return (data || []).map(sanitizeRow).filter(Boolean);
  }

  async function upsertProgress(nodeId, status, note, updatedBy) {
    const db = getClient();
    if (!db) throw new Error('Progress store is not configured');
    if (!VALID_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
    const payload = {
      node_id: String(nodeId),
      progress_status: status,
      note: String(note ?? '').slice(0, NOTE_MAX),
      updated_by: String(updatedBy ?? '').slice(0, NAME_MAX),
    };
    // Simple last-write-wins: whichever upsert commits last is current.
    const { data, error } = await db
      .from(TABLE)
      .upsert(payload, { onConflict: 'node_id' })
      .select()
      .single();
    if (error) throw new Error(error.message || 'Supabase upsert failed');
    return sanitizeRow(data) || payload;
  }

  function subscribeToProgressChanges(onRow) {
    const db = getClient();
    if (!db || typeof onRow !== 'function') return;
    unsubscribe();
    setConnectionState('connecting');

    const handle = (payload) => {
      const row = sanitizeRow(payload && payload.new);
      if (row) {
        try { onRow(row); } catch (_) { /* UI errors must not kill the channel */ }
      }
    };

    channel = db
      .channel('roadmap-progress-board')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABLE }, handle)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: TABLE }, handle)
      .subscribe((status) => {
        // supabase-js reconnects by itself; we only surface the state.
        if (status === 'SUBSCRIBED') setConnectionState('live');
        else if (status === 'TIMED_OUT') setConnectionState('reconnecting');
        else if (status === 'CHANNEL_ERROR') setConnectionState('error');
        else if (status === 'CLOSED') setConnectionState('offline');
      });
  }

  function unsubscribe() {
    if (!channel) return;
    try { channel.unsubscribe(); } catch (_) { /* already dead is fine */ }
    try { client && client.removeChannel && client.removeChannel(channel); } catch (_) {}
    channel = null;
  }

  function onConnectionChange(cb) {
    if (typeof cb !== 'function') return;
    connectionListeners.push(cb);
    try { cb(connectionState); } catch (_) {}
  }

  // Initial state before anything connects.
  connectionState = isAvailable() ? 'offline' : 'unconfigured';

  window.ProgressStore = {
    VALID_STATUSES: VALID_STATUSES.slice(),
    isConfigured,
    isAvailable,
    loadProgress,
    upsertProgress,
    subscribeToProgressChanges,
    unsubscribe,
    onConnectionChange,
    getConnectionState: () => connectionState,
  };
})();
