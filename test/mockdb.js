// In-memory stand-in for the artifact runtime's db and user capabilities (runs inside the page).
module.exports = function mock(cfg) {
  const docs = new Map(Object.entries(cfg.docs || {})), subs = new Set(), me = cfg.uid || 'u_me';
  const err = code => Object.assign(new Error(code), { code });
  const mayWrite = p => cfg.write !== false && (p === 'players/' + me || p.startsWith('data/users/' + me));
  const snapDoc = (p) => ({ id: p.split('/').pop(), exists: docs.has(p), data: () => docs.has(p) ? JSON.parse(JSON.stringify(docs.get(p))) : undefined });
  const poke = () => setTimeout(() => subs.forEach(f => f()), 5);
  const docRef = p => ({ async get() { await 0; if (cfg.failGet) throw err('unavailable'); return snapDoc(p); }, async set(v) { await 0; if (!mayWrite(p)) throw err('permission_denied'); docs.set(p, JSON.parse(JSON.stringify(v))); window.__writes = (window.__writes || 0) + 1; poke(); }, async delete() { if (!mayWrite(p) && !cfg.owner) throw err('permission_denied'); docs.delete(p); poke(); } });
  const query = (col, f, o, n) => ({
    where: (k, op, v) => query(col, f.concat([[k, op, v]]), o, n), orderBy: (k, d) => query(col, f, [k, d], n), limit: m => query(col, f, o, m),
    onSnapshot(ok, bad) {
      if (cfg.failQuery && f.length) { setTimeout(() => bad(err('failed_precondition')), 10); return () => {}; }
      const run = () => { let l = [...docs.keys()].filter(p => p.startsWith(col + '/') && p.split('/').length === 2).map(snapDoc); for (const [k, , v] of f) l = l.filter(s => (s.data() || {})[k] === v); if (o) l.sort((a, b) => ((b.data() || {})[o[0]] || 0) - ((a.data() || {})[o[0]] || 0)); ok({ docs: l.slice(0, n || 1e9), metadata: { fromCache: false } }); };
      subs.add(run); setTimeout(run, 10); return () => subs.delete(run);
    },
  });
  window.__docs = docs;
  window.claude = { use: async k => cfg.off ? null : k === 'db' ? { doc: docRef, collection: c => query(c, [], null, 0) } : { id: async () => me, isOwner: async () => !!cfg.owner } };
};
