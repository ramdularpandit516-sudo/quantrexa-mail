const store = new Map(); // key -> { count, resetAt }

function hit(key, max, windowMs) {
  const now = Date.now();
  const e = store.get(key);
  if (!e || e.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  e.count++;
  return e.count <= max;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, e] of store) if (e.resetAt < now) store.delete(k);
}, 60000).unref();

module.exports = { hit };
