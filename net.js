// Spojení televize a mobilu mimo Claude: šifrované zprávy přes dva veřejné MQTT brokery najednou.
// Tajný kód zná jen televize a mobil, který naskenoval její QR kód. Brokeru se neposílá.
window.krbNet = async (code, brokers = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt']) => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  const topic = 'krb/' + [...(await hash('tema:' + code)).slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', await hash('klic:' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const me = crypto.randomUUID(), handlers = {}, watchers = [], links = [], seen = new Set();
  const peers = new Map([[me, { peer: me, sameTab: true, isMe: true, presence: {}, t: Infinity }]]);
  const connected = () => clients.some(c => c.connected);
  const tell = () => watchers.forEach(f => f({ peers: [...peers.values()] }));
  async function send(m) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify({ ...m, from: me, id: crypto.randomUUID() }))));
    const out = new Uint8Array(12 + body.length); out.set(iv); out.set(body, 12);
    clients.forEach(c => c.connected && c.publish(topic, out, { qos: m.k === 'e' ? 1 : 0 }));
  }
  const alive = () => send({ k: 'p', d: peers.get(me).presence });
  async function receive(raw) {
    let m; try { const u = new Uint8Array(raw); m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))) } catch { return }
    if (m.from === me || seen.has(m.id)) return; // stejná zpráva dorazí z obou brokerů
    seen.add(m.id); if (seen.size > 500) seen.delete(seen.values().next().value);
    if (m.k === 'p') { const fresh = !peers.has(m.from); peers.set(m.from, { peer: m.from, sameTab: false, isMe: true, presence: m.d || {}, t: performance.now() }); if (fresh) alive(); tell() }
    else if (m.k === 'bye') { peers.delete(m.from); tell() }
    else if (m.k === 'e') (handlers[m.t] || []).forEach(f => f({ sameTab: false, isMe: true, data: m.d }));
  }
  let clients = [];
  function open() {
    // po uspání mobilu bývá staré spojení mrtvé, i když se tváří živě, proto se zakládá znovu
    const old = clients; clients = []; old.forEach(c => { c.removeAllListeners(); c.on('error', () => {}); c.end(true) });
    clients = brokers.map(u => mqtt.connect(u, { clientId: 'krb' + Math.random().toString(16).slice(2, 14), reconnectPeriod: 3000, connectTimeout: 8000, keepalive: 20, clean: true, queueQoSZero: false }));
    clients.forEach(c => {
      c.on('connect', () => c.subscribe(topic, { qos: 1 }, () => { alive(); links.forEach(f => f(true)) }));
      c.on('message', (_, d) => receive(d)); c.on('close', () => links.forEach(f => f(connected()))); c.on('error', () => {});
    });
    links.forEach(f => f(false));
  }
  open();
  setInterval(() => { alive(); const now = performance.now(); let gone = false; for (const [id, p] of peers) if (now - p.t > 21000) { peers.delete(id); gone = true } if (gone) tell() }, 6000);
  addEventListener('pagehide', () => send({ k: 'bye' }));
  let away = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 4000) open(); else alive() });
  addEventListener('pageshow', e => { if (e.persisted) open() });
  addEventListener('online', open);
  return {
    emit: async (t, d) => send({ k: 'e', t, d }),
    on: (t, f) => { (handlers[t] ??= []).push(f) },
    presence: async p => { const me_ = peers.get(me), o = { ...me_.presence, ...p }; for (const k in o) if (o[k] === null) delete o[k]; peers.set(me, { ...me_, presence: o }); alive(); tell() },
    onPeers: f => { watchers.push(f); setTimeout(tell) },
    connected, onConnection: f => { links.push(f); setTimeout(() => f(connected())) },
  };
};
