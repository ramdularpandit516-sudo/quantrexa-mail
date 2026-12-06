// Load test: N concurrent OTP sends against the server
const BASE = process.env.BASE_URL || 'http://localhost:10000';
const KEY = process.env.API_KEY || '';
const N = parseInt(process.env.N || '30', 10);

(async () => {
  const t0 = Date.now();
  const results = await Promise.all(
    Array.from({ length: N }, (_, i) =>
      fetch(BASE + '/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-KEY': KEY },
        body: JSON.stringify({
          type: 'otp',
          to: `loadtest${i}@example.com`,
          data: { code: '123456', company: 'Quantrexa' }
        })
      })
        .then(r => r.status)
        .catch(e => 'ERR ' + e.message)
    )
  );
  const ok = results.filter(s => s === 202).length;
  const limited = results.filter(s => s === 429).length;
  console.log(`Done in ${Date.now() - t0}ms -> 202: ${ok}/${N}, 429: ${limited}`);
  const h = await fetch(BASE + '/health');
  console.log('health:', JSON.stringify(await h.json()));
})();
