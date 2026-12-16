"use client";
import { useState, useEffect, useRef } from "react";

const PAIRS = ["EURUSD", "GBPUSD", "XAUUSD"] as const;
type Pair = (typeof PAIRS)[number];
type Prices = Record<Pair, number>;
const START: Prices = { EURUSD: 1.0668, GBPUSD: 1.2712, XAUUSD: 3658.0 };
const STALE_MS = 6000;

export default function Home() {
  const [tab, setTab] = useState("chart");
  const [pair, setPair] = useState<Pair>("EURUSD");
  const [login, setLogin] = useState("");
  const [pass, setPass] = useState("");
  const [server, setServer] = useState("Headway-Demo");
  const [connected, setConnected] = useState(false);
  const [botOn, setBotOn] = useState(false);
  const [kirimiOn, setKirimiOn] = useState(false);
  const [sPair, setSPair] = useState<Pair>("EURUSD");
  const [lot, setLot] = useState(0.01);
  const [balance, setBalance] = useState(10);
  const [signalsList, setSignalsList] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState("Login is OPTIONAL");
  const [price, setPrice] = useState(3658.00);
  const [forexPrice, setForexPrice] = useState(1.0668);
  const [lastAnalysis, setLastAnalysis] = useState("Waiting...");
  const [notifOn, setNotifOn] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [songIndex, setSongIndex] = useState(0);
  const [snow, setSnow] = useState<any[]>([]);
  // CLAUDE FIXED LIVE - current + prev together, never drift
  const [prices, setPrices] = useState<{ current: Prices; prev: Prices }>({ current: START, prev: START });
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [ticks, setTicks] = useState(0);
  const priceRef = useRef(3658.00);
  const forexRef = useRef(1.0668);
  const historyRef = useRef<number[]>([]);
  const forexHistRef = useRef<number[]>([]);
  const candlesRef = useRef<any[]>([]);
  const forexCandlesRef = useRef<any[]>([]);
  const tradeRef = useRef<any>(null);
  const tickRef = useRef(0);
  const lastSignalTime = useRef(0);
  const audioRef = useRef<any>(null);
  const ctxRef = useRef<any>(null);
  const addLog = (t: string) => setLogs(p => [{ time: new Date().toLocaleTimeString(), text: t }, ...p].slice(0, 25));
  const SONGS = [{ name: "🎄 Jingle Bells - Piano" },{ name: "🎅 We Wish You A Merry Christmas - Piano" },{ name: "❄️ Silent Night - Sweet Piano" },{ name: "🎁 Deck The Halls - Piano" }];
  useEffect(() => { const flakes = Array.from({ length: 25 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 5, dur: 4 + Math.random() * 5, size: 8 + Math.random() * 10 })); setSnow(flakes); }, []);
  const playPianoNote = (ctx: any, freq: number, time: number, dur: number, vol: number) => {
    const harmonics = [{ f: 1, v: 1 }, { f: 2, v: 0.35 }, { f: 3, v: 0.15 }, { f: 4, v: 0.06 }];
    harmonics.forEach(h => { const osc = ctx.createOscillator(); const g = ctx.createGain(); osc.type = h.f === 1 ? "triangle" : "sine"; osc.frequency.value = freq * h.f; g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol * h.v, time + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, time + dur); osc.connect(g); g.connect(ctx.destination); osc.start(time); osc.stop(time + dur + 0.05); });
    const bass = ctx.createOscillator(); const bg = ctx.createGain(); bass.type = "sine"; bass.frequency.value = freq / 2; bg.gain.setValueAtTime(0.0001, time); bg.gain.exponentialRampToValueAtTime(vol * 0.2, time + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.8); bass.connect(bg); bg.connect(ctx.destination); bass.start(time); bass.stop(time + dur);
  };
  const getMelody = (idx: number) => {
    if (idx === 0) return [["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",0.5],["E4",4],["F4",1],["F4",1],["F4",1.5],["F4",0.5],["F4",1],["E4",1],["E4",1],["E4",1],["E4",1],["D4",1],["D4",1],["E4",1],["D4",2],["G4",2],["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",0.5],["E4",4],["F4",1],["F4",1],["F4",1.5],["F4",0.5],["F4",1],["E4",1],["E4",1],["E4",1],["G4",1],["G4",1],["F4",1],["D4",1],["C4",4]];
    if (idx === 1) return [["C4",1],["F4",1],["F4",0.5],["G4",0.5],["F4",0.5],["E4",0.5],["D4",1],["D4",1],["D4",1],["G4",1],["G4",0.5],["A4",0.5],["G4",0.5],["F4",0.5],["E4",1],["C4",1],["C4",1],["A4",1],["A4",0.5],["B4",0.5],["A4",0.5],["G4",0.5],["F4",1],["D4",1],["D4",1],["C4",1],["F4",1],["F4",0.5],["G4",0.5],["F4",0.5],["E4",0.5],["D4",2],["C4",2]];
    if (idx === 2) return [["G4",2],["A4",1],["G4",1],["E4",3],["G4",2],["A4",1],["G4",1],["E4",3],["D5",2],["D5",1.5],["B4",1],["C5",2],["C5",1.5],["G4",1],["A4",2],["A4",1.5],["C5",1],["B4",1],["A4",2],["G4",1],["A4",1],["G4",1],["E4",3]];
    return [["G4",1],["F4",1],["E4",1],["D4",1],["C4",1],["D4",1],["E4",1],["C4",2],["E4",1],["F4",1],["G4",1],["A4",1],["G4",1],["F4",1],["E4",1],["D4",1],["C4",2],["G4",1],["F4",1],["E4",1],["D4",1],["C4",1],["D4",1],["E4",1],["C4",2],["E4",1],["F4",1],["G4",1],["A4",1],["G4",1],["F4",1],["E4",1],["D4",1],["C4",3]];
  };
  const playSongPiano = (idx: number) => {
    if (audioRef.current) { clearInterval(audioRef.current); audioRef.current = null; }
    if (ctxRef.current) { try { ctxRef.current.close(); } catch {} }
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    ctxRef.current = ctx; if (ctx.state === "suspended") ctx.resume();
    const N: any = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 };
    const melody = getMelody(idx); let step = 0; let nextTime = ctx.currentTime + 0.1; const beat = idx === 2 ? 0.6 : 0.42;
    const timer = setInterval(() => { if (step >= melody.length) { step = 0; nextTime = ctx.currentTime + 0.3; } const [note, beats] = melody[step]; const dur = (beats as number) * beat * 1.1; playPianoNote(ctx, N[note as string], nextTime, dur, 0.28); if (step % 4 === 0) playPianoNote(ctx, N["C4"], nextTime, dur * 1.5, 0.08); if (step % 4 === 2) playPianoNote(ctx, N["G4"] / 2, nextTime, dur * 1.5, 0.07); nextTime += (beats as number) * beat; step++; }, 80);
    audioRef.current = timer; setMusicOn(true); setSongIndex(idx);
  };
  const toggleMusic = () => { if (musicOn) { if (audioRef.current) { clearInterval(audioRef.current); audioRef.current = null; } if (ctxRef.current) { try { ctxRef.current.close(); } catch {} } setMusicOn(false); return; } playSongPiano(songIndex); };
  const nextSong = () => { playSongPiano((songIndex + 1) % SONGS.length); };
  const connect = () => { if (!login || !pass) return setMsg("Login is optional"); setConnected(true); setMsg("Connected " + server + " - " + login); addLog("Connected " + server); setPass(""); };
  useEffect(() => { if ("Notification" in window && Notification.permission === "granted") setNotifOn(true); }, []);
  const enableNotif = async () => { if (!("Notification" in window)) return alert("Use Chrome"); const p = await Notification.requestPermission(); if (p === "granted") { setNotifOn(true); alert("✅ Pop ON"); } else alert("Please Allow"); };
  const popSignal = (s: any) => { const text = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)}`; try { if ("Notification" in window && Notification.permission === "granted") { const n = new Notification("🔔 KIRIMISCALPER 🎄", { body: text, requireInteraction: true }); n.onclick = () => { window.focus(); setTab("signals"); n.close(); }; } } catch {} try { if (navigator.vibrate) navigator.vibrate([500,200,500,200,500]); } catch {} };
  const copyOne = (s: any) => { const txt = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)} Lot ${lot}`; navigator.clipboard?.writeText(txt); alert("Copied!\n" + txt); };
  const pushGold = (p: number) => { priceRef.current = p; setPrice(p); historyRef.current.push(p); if (historyRef.current.length > 200) historyRef.current.shift(); tickRef.current++; if (tickRef.current % 3 === 0) { const slice = historyRef.current.slice(-3); candlesRef.current.push({ open: slice[0], high: Math.max(...slice), low: Math.min(...slice), close: slice[slice.length-1] }); if (candlesRef.current.length > 50) candlesRef.current.shift(); } };
  const pushForex = (p: number) => { forexRef.current = p; setForexPrice(p); forexHistRef.current.push(p); if (forexHistRef.current.length > 200) forexHistRef.current.shift(); if (forexHistRef.current.length % 3 === 0) { const slice = forexHistRef.current.slice(-3); forexCandlesRef.current.push({ open: slice[0], high: Math.max(...slice), low: Math.min(...slice), close: slice[slice.length-1] }); if (forexCandlesRef.current.length > 50) forexCandlesRef.current.shift(); } };
  // MERGED LIVE - Claude's fixed logic + Kirimi scalper candles
  useEffect(() => {
    const fetchLive = async () => {
      const updated: Partial<Prices> = {};
      try { const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT"); const d = await r.json(); const p = parseFloat(d.price); if (p > 1000) { pushGold(p); updated.XAUUSD = p; } } catch {}
      try { const r = await fetch("https://api.exchangerate.host/convert?from=EUR&to=USD&amount=1"); const d = await r.json(); const p = parseFloat(d.result); if (p > 0.5 && p < 2) { if (sPair === "EURUSD") pushForex(p); updated.EURUSD = p; } } catch {}
      try { const r = await fetch("https://api.exchangerate.host/convert?from=GBP&to=USD&amount=1"); const d = await r.json(); const p = parseFloat(d.result); if (p > 0.5 && p < 2) { if (sPair === "GBPUSD") pushForex(p); updated.GBPUSD = p; } } catch {}
      if (Object.keys(updated).length > 0) {
        setPrices((s) => { const prev = { ...s.prev }; for (const k of Object.keys(updated) as Pair[]) prev[k] = s.current[k]; return { prev, current: { ...s.current, ...updated } as Prices }; });
        setLastUpdate(Date.now()); setTicks((c) => c + 1);
      }
      if (tradeRef.current) { const tr = tradeRef.current; const cur = tr.pair === "XAUUSD" ? priceRef.current : forexRef.current; const isGold = tr.pair === "XAUUSD"; const mult = isGold ? 10 : 10000; const tp = tr.tp || 5; const pp = tr.dir === "BUY" ? (cur - tr.entry) * mult : (tr.entry - cur) * mult; if (pp >= tp || pp <= -tp) { tradeRef.current = null; addLog(`CLOSED ${tr.dir} ${tr.pair} ${pp.toFixed(1)} pips`); } }
    };
    fetchLive();
    const fetchTimer = setInterval(fetchLive, 2000);
    const clockTimer = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(fetchTimer); clearInterval(clockTimer); };
  }, [lot, sPair]);
  useEffect(() => {
    if (!botOn) return;
    const iv = setInterval(() => { if (tradeRef.current) return; const isGold = sPair === "XAUUSD"; const candles = isGold ? candlesRef.current : forexCandlesRef.current; const cur = isGold ? priceRef.current : forexRef.current; if (candles.length < 5) return; const closes = candles.slice(-14).map(c => c.close); let gains = 0, losses = 0; for (let i = 1; i < closes.length; i++) { const d = closes[i] - closes[i-1]; if (d > 0) gains += d; else losses += -d; } const rs = losses === 0 ? 100 : gains / (losses || 0.00001); const rsi = 100 - (100 / (1 + rs)); const ma9 = closes.slice(-9).reduce((a,b)=>a+b,0) / Math.min(9, closes.length); const maUp = cur > ma9; if (rsi < 30 && maUp) { const tr = { dir: "BUY", entry: cur, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; addLog(`AUTO BUY ${sPair} @ ${cur.toFixed(isGold ? 2 : 5)} RSI ${rsi.toFixed(1)}`); } else if (rsi > 70 && !maUp) { const tr = { dir: "SELL", entry: cur, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; addLog(`AUTO SELL ${sPair} @ ${cur.toFixed(isGold ? 2 : 5)} RSI ${rsi.toFixed(1)}`); } }, 3000);
    return () => clearInterval(iv);
  }, [botOn, sPair, lot]);
  useEffect(() => {
    if (!kirimiOn) return;
    const iv = setInterval(() => { const candles = candlesRef.current; const hist = historyRef.current; if (candles.length < 3 || hist.length < 6) { setLastAnalysis(`Starting... ${candles.length}/3 - Live XAUUSD ${priceRef.current.toFixed(2)}`); return; } const last = candles[candles.length - 1]; const prev = candles[candles.length - 2]; const recentHigh = Math.max(...candles.slice(-5).map(c => c.high)); const recentLow = Math.min(...candles.slice(-5).map(c => c.low)); const cur = priceRef.current; const prevPrice = hist[hist.length - 2] || cur; const momentumUp = cur > prevPrice; const momentumDown = cur < prevPrice; const sweepLow = last.low < recentLow && cur > recentLow; const sweepHigh = last.high > recentHigh && cur < recentHigh; const bosUp = cur > recentHigh; const bosDown = cur < recentLow; const bullishEngulfing = last.close > last.open && last.close > prev.open; const bearishEngulfing = last.close < last.open && last.close < prev.open; const buyScore = (sweepLow?1:0)+(bosUp?1:0)+(bullishEngulfing?1:0)+(momentumUp?1:0); const sellScore = (sweepHigh?1:0)+(bosDown?1:0)+(bearishEngulfing?1:0)+(momentumDown?1:0); setLastAnalysis(`Live XAUUSD ${cur.toFixed(2)} | BUY ${buyScore}/4 SELL ${sellScore}/4`); const now2 = Date.now(); if (now2 - lastSignalTime.current < 5000) return; if (buyScore >= 2) { const entry = cur; const s = { dir: "BUY", entry, tp: entry+0.5, sl: entry-0.5, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `Score ${buyScore}/4 UP` }; lastSignalTime.current = now2; setSignalsList(p => [s, ...p].slice(0, 20)); popSignal(s); addLog(`KIRIMI BUY @ ${entry.toFixed(2)}`); } else if (sellScore >= 2) { const entry = cur; const s = { dir: "SELL", entry, tp: entry-0.5, sl: entry+0.5, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `Score ${sellScore}/4 DOWN` }; lastSignalTime.current = now2; setSignalsList(p => [s, ...p].slice(0, 20)); popSignal(s); addLog(`KIRIMI SELL @ ${entry.toFixed(2)}`); } }, 1000);
    return () => clearInterval(iv);
  }, [kirimiOn, lot]);
  const isLive = lastUpdate !== null && now - lastUpdate < STALE_MS;
  const decimals = (p: Pair) => (p === "XAUUSD" ? 2 : 5);
  const curPairKey: Pair = tab === "scalper" ? sPair : pair;
  const currentPrice = prices.current[curPairKey];
  const change = currentPrice - prices.prev[curPairKey];
  const isUp = change >= 0;
  const badge = isLive ? "● LIVE" : lastUpdate === null ? "● CONNECTING" : "● DELAYED";
  const badgeColor = isLive ? "#14532d" : "#78350f";
  const chartUrl = "https://s.tradingview.com/widgetembed/?symbol=OANDA:" + pair + "&interval=15&theme=dark&style=1&locale=en&toolbarbg=f1f3f6&enable_publishing=false&hide_top_toolbar=false&hide_legend=false&save_image=false&calendar=false&hide_volume=false";
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  const navBtn = (v: string, label: string, icon: string) => (<button key={v} onClick={() => setTab(v)} style={{ flex: 1, padding: "8px 2px", border: "none", background: tab === v ? "#eab308" : "transparent", color: tab === v ? "#000" : "#fff", borderRadius: 10, fontSize: 10, fontWeight: "bold", display: "flex", flexDirection: "column" as any, alignItems: "center", gap: 1 }}><span style={{ fontSize: 16 }}>{icon}</span>{label}{v === "signals" && signalsList.length > 0 ? ` (${signalsList.length})` : ""}</button>);
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "linear-gradient(180deg, #0a0f1e 0%, #1a0f1e 100%)", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: "8px 8px 70px 8px", position: "relative" as any, overflow: "hidden" }}>
      {snow.map(f => (<span key={f.id} style={{ position: "fixed", top: -20, left: `${f.left}%`, fontSize: f.size, zIndex: 1, pointerEvents: "none" as any, animation: `fall ${f.dur}s linear infinite`, animationDelay: `${f.delay}s` }}>❄️</span>))}
      <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(360deg); } } @keyframes pulse { 0%{opacity:1} 50%{opacity:0.3} 100%{opacity:1} }`}</style>
      <div style={{ background: "linear-gradient(90deg, #c1121f, #17853b, #c1121f)", padding: "8px 10px", borderRadius: 12, textAlign: "center", fontWeight: "bold", fontSize: 13, position: "relative" as any, zIndex: 2 }}>🎄 Merry Christmas Kirimi FX 🎅 ❄️ Merry Christmas & Happy New Year 🎁</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 4px", position: "relative" as any, zIndex: 2 }}><b style={{ fontSize: 14 }}>🎄 Kirimi FX <span style={{ color: "#eab308" }}>{currentPrice.toFixed(decimals(curPairKey))}</span></b>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={toggleMusic} style={{ padding: "5px 10px", background: musicOn ? "#c1121f" : "#333", color: "#fff", border: "none", borderRadius: 20, fontSize: 11, fontWeight: "bold" }}>{musicOn ? "🎵 Playing" : "🎄 Play Sweet Piano"}</button>
          <button onClick={enableNotif} style={{ padding: "5px 10px", background: notifOn ? "#22c55e" : "#333", color: "#fff", border: "none", borderRadius: 20, fontSize: 11, fontWeight: "bold" }}>{notifOn ? "🔔 ON" : "🔕 OFF"}</button>
        </div>
      </div>
      <div style={{ background: "#111827", padding: 8, borderRadius: 10, marginBottom: 6, display: "flex", justifyContent: "space-between", fontSize: 11, position: "relative" as any, zIndex: 2 }}><span style={{ animation: isLive ? "pulse 1.5s infinite" : "none", background: badgeColor, padding: "3px 8px", borderRadius: 20, fontWeight: "bold" }}>{badge}</span><span style={{ color: "#94a3b8" }}>{lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : "..."} | Ticks: {ticks} | Change: {isUp ? "+" : ""}{change.toFixed(decimals(curPairKey))}</span><span>EURUSD {prices.current.EURUSD.toFixed(5)} | GBPUSD {prices.current.GBPUSD.toFixed(5)} | XAUUSD {prices.current.XAUUSD.toFixed(2)}</span></div>
      {musicOn && <div style={{ background: "#111827", padding: "8px 10px", borderRadius: 10, marginBottom: 6, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" as any, zIndex: 2 }}><span style={{ fontSize: 12 }}>🎹 Now: <b>{SONGS[songIndex].name}</b></span><div style={{ display: "flex", gap: 6 }}><button onClick={nextSong} style={{ padding: "5px 10px", background: "#17853b", color: "#fff", border: "none", borderRadius: 15, fontSize: 11, fontWeight: "bold" }}>⏭️ Next</button><button onClick={toggleMusic} style={{ padding: "5px 10px", background: "#c1121f", color: "#fff", border: "none", borderRadius: 15, fontSize: 11, fontWeight: "bold" }}>⏹️ Stop</button></div></div>}
      {tab === "chart" && <div style={{ position: "relative" as any, zIndex: 2 }}>
        <div style={{ display: "flex", gap: 6, margin: "4px 0" }}>{PAIRS.map((p) => { const up = prices.current[p] >= prices.prev[p]; return (<button key={p} onClick={() => setPair(p)} style={{ flex: 1, padding: "6px 10px", borderRadius: 20, border: "none", background: pair === p ? "#c1121f" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 11 }}>{p} {prices.current[p].toFixed(decimals(p))} {up ? "▲" : "▼"}</button>); })}</div>
        <div style={{ background: "#000", borderRadius: 10, overflow: "hidden", border: "2px solid #eab308" }}><iframe key={pair} src={chartUrl} style={{ width: "100%", height: "calc(100vh - 240px)", border: "none" }} /></div>
        <p style={{ fontSize: 11, color: "#94a3b8", margin: "6px 4px" }}>Sources: EURUSD and GBPUSD from exchangerate.host. XAUUSD from Binance PAXGUSDT, a gold-backed token that tracks gold but is not spot XAUUSD. Chart is TradingView's own data and may differ slightly.</p>
      </div>}
      {tab === "scalper" && <div style={{ position: "relative" as any, zIndex: 2 }}>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10, border: "1px solid #17853b" }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance 🎁</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Live {sPair}</p><b>{prices.current[sPair].toFixed(decimals(sPair))}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "ON 🎄" : "OFF"}</b></div></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway (OPTIONAL)</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Login - Optional" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password - Optional" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Save Login (Optional)"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>🎄 Auto Scalper - NO LOGIN NEEDED</h3><div style={{ display: "flex", gap: 6 }}>{PAIRS.map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#c1121f" : "#222", color: "white", fontWeight: "bold" }}>{p}</button>)}</div><p style={{ fontSize: 12 }}>Lot {lot} | TP 10 SL 10 | {badge}</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!botOn ? <button onClick={() => setBotOn(true)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#17853b", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>🎅 START AUTO SCALPER</button> : <button onClick={() => setBotOn(false)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#c1121f", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>STOP</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "kirimi" && <div style={{ position: "relative" as any, zIndex: 2 }}>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance 🎁</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Live XAUUSD</p><b>{price.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Kirimi</p><b>{kirimiOn ? "ON 🎄" : "OFF"}</b></div></div>
        <div style={{ background: "#065f46", padding: 10, borderRadius: 10, marginTop: 10, fontSize: 12 }}><b>Live:</b> {lastAnalysis}<br />Signals: {signalsList.length} | Pop: {notifOn ? "ON" : "OFF"} | Music: {musicOn ? "🎹 " + SONGS[songIndex].name : "Off"} | {badge}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway (OPTIONAL)</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Login - Optional" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password - Optional" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Save Login (Optional)"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>🎅 KirimiScalper - NO LOGIN NEEDED</h3><p style={{ fontSize: 12 }}>Lot {lot} | TP 5 SL 5</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!kirimiOn ? <button onClick={() => setKirimiOn(true)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#17853b", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>🎄 START KIRIMISCALPER</button> : <button onClick={() => setKirimiOn(false)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#c1121f", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>STOP</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "signals" && <div style={{ position: "relative" as any, zIndex: 2 }}>
        <h2 style={{ textAlign: "center", fontSize: 18, margin: "6px 0" }}>🎄 Signals for MT5 🎁</h2>
        {signalsList.length === 0 && <div style={{ background: "#111827", padding: 20, borderRadius: 12, textAlign: "center" }}>No signals yet.<br />Go to KirimiScalper → START - NO LOGIN → Wait 6 sec.</div>}
        {signalsList.map((s, i) => (<div key={i} style={{ background: s.dir === "BUY" ? "#17853b" : "#c1121f", padding: 14, borderRadius: 14, textAlign: "center", marginTop: 10, border: "1px solid #eab308" }}><div style={{ fontSize: 18, fontWeight: "bold" }}>{i === 0 ? "🔔 LATEST - " : ""}{s.dir} XAUUSD @ {s.entry.toFixed(2)} 🎄</div><div style={{ fontSize: 12 }}>Time: {s.time} | {s.livePrice} | Lot {lot}</div><div style={{ background: "#00000055", padding: 10, borderRadius: 10, marginTop: 8, fontSize: 14 }}>Entry <b>{s.entry.toFixed(2)}</b> | TP <b>{s.tp.toFixed(2)}</b> | SL <b>{s.sl.toFixed(2)}</b><br />{s.reason}</div><button onClick={() => copyOne(s)} style={{ marginTop: 10, padding: "12px 20px", background: "#fff", color: "#000", border: "none", borderRadius: 10, fontWeight: "bold", width: "100%" }}>📋 COPY THIS SIGNAL</button></div>))}
        <a href="/mt5.html" style={{ display: "block", marginTop: 12, background: "#c1121f", color: "#fff", padding: 14, borderRadius: 10, fontWeight: "bold", textDecoration: "none", textAlign: "center" }}>🎅 Open MT5 → Trade Latest</a>
      </div>}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 500, margin: "0 auto", background: "#111827", display: "flex", gap: 4, padding: "6px 6px", borderTop: "2px solid #c1121f", zIndex: 100 }}>
        {navBtn("chart", "Chart 🎄", "📈")}
        {navBtn("scalper", "Auto 🎅", "🤖")}
        {navBtn("kirimi", "Kirimi 🎁", "⚡")}
        {navBtn("signals", "Signals 🔔", "📡")}
        <a href="/mt5.html" style={{ flex: 1, padding: "8px 2px", background: "#c1121f", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: "bold", textAlign: "center", textDecoration: "none", display: "flex", flexDirection: "column" as any, alignItems: "center", gap: 1 }}><span style={{ fontSize: 16 }}>💹</span>MT5 🎄</a>
      </div>
    </main>
  );
}
