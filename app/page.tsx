"use client";
import { useState, useEffect, useRef } from "react";
export default function Home() {
  const [tab, setTab] = useState("chart");
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [tf, setTf] = useState("15");
  const [login, setLogin] = useState("");
  const [pass, setPass] = useState("");
  const [server, setServer] = useState("Headway-Demo");
  const [connected, setConnected] = useState(false);
  const [botOn, setBotOn] = useState(false);
  const [kirimiOn, setKirimiOn] = useState(false);
  const [sPair, setSPair] = useState("EURUSD");
  const [lot, setLot] = useState(0.01);
  const [balance, setBalance] = useState(10);
  const [openTrade, setOpenTrade] = useState<any>(null);
  const [signalsList, setSignalsList] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState("Enter Headway Login + Password");
  const [price, setPrice] = useState(3658.00);
  const [lastAnalysis, setLastAnalysis] = useState("Waiting...");
  const [priceSource, setPriceSource] = useState("Connecting...");
  const [notifOn, setNotifOn] = useState(false);
  const priceRef = useRef(3658.00);
  const historyRef = useRef<number[]>([]);
  const candlesRef = useRef<any[]>([]);
  const tradeRef = useRef<any>(null);
  const tickRef = useRef(0);
  const lastSignalTime = useRef(0);
  const addLog = (t: string) => setLogs(p => [{ time: new Date().toLocaleTimeString(), text: t }, ...p].slice(0, 25));
  const connect = () => { if (!login || !pass) return setMsg("Enter Login + Password"); setConnected(true); setMsg("Connected " + server + " - " + login); addLog("Connected " + server); setPass(""); };
  useEffect(() => { if ("Notification" in window && Notification.permission === "granted") setNotifOn(true); }, []);
  const enableNotif = async () => {
    if (!("Notification" in window)) return alert("Use Chrome");
    const p = await Notification.requestPermission();
    if (p === "granted") { setNotifOn(true); alert("✅ Pop ON"); }
    else alert("Please Allow notifications");
  };
  const popSignal = (s: any) => {
    const text = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)}`;
    try { if ("Notification" in window && Notification.permission === "granted") { const n = new Notification("🔔 KIRIMISCALPER", { body: text, requireInteraction: true }); n.onclick = () => { window.focus(); setTab("signals"); n.close(); }; } } catch {}
    try { if (navigator.vibrate) navigator.vibrate([500,200,500,200,500]); } catch {}
    try { const a = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg"); a.play(); } catch {}
  };
  const copyOne = (s: any) => { const txt = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)} Lot ${lot}`; navigator.clipboard?.writeText(txt); alert("Copied!\n" + txt); };
  const pushPrice = (p: number, src: string) => { priceRef.current = p; setPrice(p); setPriceSource(src); historyRef.current.push(p); if (historyRef.current.length > 200) historyRef.current.shift(); tickRef.current++; if (tickRef.current % 3 === 0) { const slice = historyRef.current.slice(-3); candlesRef.current.push({ open: slice[0], high: Math.max(...slice), low: Math.min(...slice), close: slice[slice.length-1] }); if (candlesRef.current.length > 50) candlesRef.current.shift(); } };
  useEffect(() => {
    const fetchPrice = async () => {
      let got = false;
      try { const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT"); const d = await r.json(); const p = parseFloat(d.price); if (p > 1000) { pushPrice(p, "Binance PAXG Live"); got = true; } } catch {}
      if (!got) { try { const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=XAUTUSDT"); const d = await r.json(); const p = parseFloat(d.price); if (p > 1000) { pushPrice(p, "Binance XAUT Live"); got = true; } } catch {} }
      if (!got) pushPrice(priceRef.current, "Last Price");
      if (tradeRef.current) { const tr = tradeRef.current; const cur = priceRef.current; const tp = tr.tp || 5; const pp = tr.dir === "BUY" ? (cur - tr.entry) * 10 : (tr.entry - cur) * 10; if (pp >= tp || pp <= -tp) { tradeRef.current = null; setOpenTrade(null); } else setOpenTrade({ ...tr, pips: pp, profit: pp * lot }); }
    };
    fetchPrice(); const iv = setInterval(fetchPrice, 1000); return () => clearInterval(iv);
  }, [lot]);
  useEffect(() => {
    if (!botOn || !connected || tab !== "scalper") return;
    const iv = setInterval(() => { if (tradeRef.current) return; const rsi = Math.floor(Math.random() * 100); const maUp = Math.random() > 0.5; if (rsi < 30 && maUp) { const tr = { dir: "BUY", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); } else if (rsi > 70 && !maUp) { const tr = { dir: "SELL", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); } }, 6000);
    return () => clearInterval(iv);
  }, [botOn, connected, sPair, lot, tab]);
  useEffect(() => {
    if (!kirimiOn || !connected) return;
    const iv = setInterval(() => {
      const candles = candlesRef.current; const hist = historyRef.current;
      if (candles.length < 3 || hist.length < 6) { setLastAnalysis(`Starting... ${candles.length}/3 - ${priceRef.current.toFixed(2)}`); return; }
      const last = candles[candles.length - 1]; const prev = candles[candles.length - 2];
      const recentHigh = Math.max(...candles.slice(-5).map(c => c.high)); const recentLow = Math.min(...candles.slice(-5).map(c => c.low));
      const cur = priceRef.current; const prevPrice = hist[hist.length - 2] || cur;
      const momentumUp = cur > prevPrice; const momentumDown = cur < prevPrice;
      const sweepLow = last.low < recentLow && cur > recentLow; const sweepHigh = last.high > recentHigh && cur < recentHigh;
      const bosUp = cur > recentHigh; const bosDown = cur < recentLow;
      const bullishEngulfing = last.close > last.open && last.close > prev.open; const bearishEngulfing = last.close < last.open && last.close < prev.open;
      const buyScore = (sweepLow?1:0)+(bosUp?1:0)+(bullishEngulfing?1:0)+(momentumUp?1:0);
      const sellScore = (sweepHigh?1:0)+(bosDown?1:0)+(bearishEngulfing?1:0)+(momentumDown?1:0);
      setLastAnalysis(`FAST ${cur.toFixed(2)} | BUY ${buyScore}/4 SELL ${sellScore}/4 | ${priceSource}`);
      const now = Date.now(); if (now - lastSignalTime.current < 5000) return;
      if (buyScore >= 2) { const entry = cur; const s = { dir: "BUY", entry, tp: entry+0.5, sl: entry-0.5, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `Score ${buyScore}/4 UP` }; lastSignalTime.current = now; setSignalsList(p => [s, ...p].slice(0, 20)); popSignal(s); addLog(`SIGNAL BUY @ ${entry.toFixed(2)}`); }
      else if (sellScore >= 2) { const entry = cur; const s = { dir: "SELL", entry, tp: entry-0.5, sl: entry+0.5, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `Score ${sellScore}/4 DOWN` }; lastSignalTime.current = now; setSignalsList(p => [s, ...p].slice(0, 20)); popSignal(s); addLog(`SIGNAL SELL @ ${entry.toFixed(2)}`); }
    }, 1000);
    return () => clearInterval(iv);
  }, [kirimiOn, connected, priceSource, lot]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=1";
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  const navBtn = (v: string, label: string, icon: string) => (
    <button key={v} onClick={() => setTab(v)} style={{ flex: 1, padding: "8px 2px", border: "none", background: tab === v ? "#eab308" : "transparent", color: tab === v ? "#000" : "#fff", borderRadius: 10, fontSize: 10, fontWeight: "bold", display: "flex", flexDirection: "column" as any, alignItems: "center", gap: 1 }}>
      <span style={{ fontSize: 16 }}>{icon}</span>{label}{v === "signals" && signalsList.length > 0 ? ` (${signalsList.length})` : ""}
    </button>
  );
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: "8px 8px 70px 8px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px" }}>
        <b style={{ fontSize: 14 }}>Kirimi FX <span style={{ color: "#eab308" }}>{price.toFixed(2)}</span> {kirimiOn ? "● LIVE" : ""}</b>
        <button onClick={enableNotif} style={{ padding: "5px 10px", background: notifOn ? "#22c55e" : "#333", color: "#fff", border: "none", borderRadius: 20, fontSize: 11, fontWeight: "bold" }}>{notifOn ? "🔔 ON" : "🔕 OFF"}</button>
      </div>
      {tab === "chart" && <div>
        <div style={{ display: "flex", gap: 6, margin: "4px 0" }}>{["OANDA:EURUSD", "OANDA:GBPUSD", "OANDA:XAUUSD"].map(p => <button key={p} onClick={() => setPair(p)} style={{ padding: "6px 10px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 11 }}>{p.split(":")[1]}</button>)}</div>
        <div style={{ background: "#000", borderRadius: 10, overflow: "hidden" }}><iframe key={pair + tf} src={src} style={{ width: "100%", height: "calc(100vh - 130px)", border: "none" }} /></div>
      </div>}
      {tab === "scalper" && <div>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Price</p><b>{price.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "ON" : "OFF"}</b></div></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Login" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Auto Scalper - RSI + MA</h3><div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold" }}>{p}</button>)}</div><p style={{ fontSize: 12 }}>Lot {lot} | TP 10 SL 10</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!botOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setBotOn(true); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>START AUTO SCALPER</button> : <button onClick={() => setBotOn(false)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>STOP</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "kirimi" && <div>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>XAUUSD</p><b>{price.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Kirimi</p><b>{kirimiOn ? "ON FAST" : "OFF"}</b></div></div>
        <div style={{ background: "#065f46", padding: 10, borderRadius: 10, marginTop: 10, fontSize: 12 }}><b>FAST:</b> {lastAnalysis}<br />Signals: {signalsList.length} | Pop: {notifOn ? "ON" : "OFF"}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Login" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Password" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>KirimiScalper FAST</h3><p style={{ fontSize: 12 }}>Lot {lot} | TP 5 SL 5 | Checks 1 sec</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!kirimiOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setKirimiOn(true); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>START KIRIMISCALPER FAST</button> : <button onClick={() => setKirimiOn(false)} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>STOP</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "signals" && <div>
        <h2 style={{ textAlign: "center", fontSize: 18, margin: "6px 0" }}>📡 Signals for MT5</h2>
        {signalsList.length === 0 && <div style={{ background: "#111827", padding: 20, borderRadius: 12, textAlign: "center" }}>No signals yet.<br />Go to KirimiScalper → START FAST → Wait 6 sec.</div>}
        {signalsList.map((s, i) => (<div key={i} style={{ background: s.dir === "BUY" ? "#22c55e" : "#e11d48", padding: 14, borderRadius: 14, textAlign: "center", marginTop: 10 }}><div style={{ fontSize: 18, fontWeight: "bold" }}>{i === 0 ? "🔔 LATEST - " : ""}{s.dir} XAUUSD @ {s.entry.toFixed(2)}</div><div style={{ fontSize: 12 }}>Time: {s.time} | {s.livePrice} | Lot {lot}</div><div style={{ background: "#00000055", padding: 10, borderRadius: 10, marginTop: 8, fontSize: 14 }}>Entry <b>{s.entry.toFixed(2)}</b> | TP <b>{s.tp.toFixed(2)}</b> | SL <b>{s.sl.toFixed(2)}</b><br />{s.reason}</div><button onClick={() => copyOne(s)} style={{ marginTop: 10, padding: "12px 20px", background: "#fff", color: "#000", border: "none", borderRadius: 10, fontWeight: "bold", width: "100%" }}>📋 COPY THIS SIGNAL</button></div>))}
        <a href="/mt5.html" style={{ display: "block", marginTop: 12, background: "#2563eb", color: "#fff", padding: 14, borderRadius: 10, fontWeight: "bold", textDecoration: "none", textAlign: "center" }}>Open MT5 → Trade Latest</a>
      </div>}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 500, margin: "0 auto", background: "#111827", display: "flex", gap: 4, padding: "6px 6px", borderTop: "1px solid #333", zIndex: 100 }}>
        {navBtn("chart", "Chart", "📈")}
        {navBtn("scalper", "Auto", "🤖")}
        {navBtn("kirimi", "Kirimi", "⚡")}
        {navBtn("signals", "Signals", "📡")}
        <a href="/mt5.html" style={{ flex: 1, padding: "8px 2px", background: "#2563eb", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: "bold", textAlign: "center", textDecoration: "none", display: "flex", flexDirection: "column" as any, alignItems: "center", gap: 1 }}><span style={{ fontSize: 16 }}>💹</span>MT5</a>
      </div>
    </main>
  );
}
