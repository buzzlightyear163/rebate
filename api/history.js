// Vercel function (REBATE): reads one page (100) of a wallet's transactions from Helius and returns a
// compact, read-only summary per transaction. Needs the env var HELIUS_API_KEY (free key from dashboard.helius.dev).
// It only ever takes a public address. It never takes, stores or forwards a private key.
const ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const SIG = /^[1-9A-HJ-NP-Za-km-z]{60,100}$/;
const WSOL = "So11111111111111111111111111111111111111112";
const uniq = a => [...new Set(a.filter(Boolean))];

function norm(t) {
  const payer = t.feePayer;
  const pos = [], wsol = [];
  let tok = false;
  for (const a of t.accountData || []) {
    if (a.nativeBalanceChange > 0 && a.account !== payer) pos.push([a.account, a.nativeBalanceChange]);
    for (const b of a.tokenBalanceChanges || []) {
      const amt = Number((b.rawTokenAmount && b.rawTokenAmount.tokenAmount) || 0);
      if (!amt) continue;
      if (b.mint === WSOL) { if (amt > 0 && b.userAccount !== payer) wsol.push([b.userAccount, amt]); }
      else if (b.userAccount === payer) tok = true;
    }
  }
  const top = [], inner = [];
  for (const i of t.instructions || []) {
    top.push(i.programId);
    for (const x of i.innerInstructions || []) inner.push(x.programId);
  }
  return { sig: t.signature, ts: t.timestamp, payer, err: !!t.transactionError, tok, pos, wsol, top: uniq(top), inner: uniq(inner) };
}

async function get(url) {
  const c = new AbortController(), timer = setTimeout(() => c.abort(), 9000);
  try { return await fetch(url, { signal: c.signal, headers: { accept: "application/json" } }); }
  finally { clearTimeout(timer); }
}

module.exports = async (req, res) => {
  res.setHeader("content-type", "application/json; charset=utf-8");
  const key = process.env.HELIUS_API_KEY;
  const q = req.query || {};
  if (q.ping !== undefined) {
    res.setHeader("cache-control", "no-store");
    res.status(200).json({ ok: true, helius: !!key });
    return;
  }
  const address = String(q.address || ""), before = String(q.before || "");
  if (!ADDR.test(address)) { res.status(400).json({ error: "bad address" }); return; }
  if (before && !SIG.test(before)) { res.status(400).json({ error: "bad cursor" }); return; }
  if (!key) { res.status(503).json({ error: "no-key" }); return; }

  const tries = [
    ["https://api.helius.xyz", "before-signature"],
    ["https://mainnet.helius-rpc.com", "before-signature"],
    ["https://api.helius.xyz", "before"],
  ];
  let last = 502;
  for (const [host, param] of tries) {
    const qs = new URLSearchParams({ "api-key": key, limit: "100" });
    if (before) qs.set(param, before);
    let r;
    try { r = await get(`${host}/v0/addresses/${address}/transactions?${qs}`); }
    catch (e) { last = 504; continue; }
    if (r.status === 401 || r.status === 403) { res.status(502).json({ error: "helius-auth" }); return; }
    if (r.status === 429) { res.status(429).json({ error: "rate" }); return; }
    if (!r.ok) { last = r.status; continue; }
    let j;
    try { j = await r.json(); } catch (e) { last = 502; continue; }
    if (!Array.isArray(j)) { last = 502; continue; }
    const txs = j.map(norm);
    const next = j.length >= 100 ? j[j.length - 1].signature : null;
    res.setHeader("cache-control", before ? "s-maxage=3600, stale-while-revalidate=86400" : "s-maxage=30, stale-while-revalidate=60");
    res.status(200).json({ src: "helius", txs, next });
    return;
  }
  res.status(last >= 400 && last < 600 ? 502 : 502).json({ error: "upstream", status: last });
};
