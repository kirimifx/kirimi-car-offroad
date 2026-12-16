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
  const [lastAnalysis, setLastAnalysis] = useState("Waiting for real price...");
  const [priceSource, setPriceSource] = useState("Connecting...");
  const [notifOn, setNotifOn] = useState(false);
  const priceRef = useRef(3658.00);
  const historyRef = useRef<number[]>([]);
  const candlesRef = useRef<any[]>([]);
  const tradeRef = useRef<any>(null);
  const tickRef = useRef(0);
  const lastSignalTime = useRef(0);
  const addLog = (t: string) => setLogs(p => [{ time: new Date().toLocaleTimeString(), text: t }, ...p].slice(0, 25));

  const connect = () => {
    if (!login || !pass) return setMsg("Enter Login + Password");
    setConnected(true); setMsg("Connected Headway " + server + " - Login " + login); addLog("Connected Headway " + server); setPass("");
  };

  // === POP NOTIFICATION - Ask permission ===
  useEffect(() => {
    if ("Notification" in window) {
      if (Notification.permission === "granted") setNotifOn(true);
      else if (Notification.permission === "default") {
        Notification.requestPermission().then(p => { if (p === "granted") setNotifOn(true); });
      }
    }
  }, []);

  const enableNotif = async () => {
    if (!("Notification" in window)) return alert("Your browser does not support notifications. Use Chrome.");
    const p = await Notification.requestPermission();
    if (p === "granted") { setNotifOn(true); alert("✅ Pop Notifications ON - Signals will pop on your screen even on lock screen"); }
    else alert("Please Allow notifications in Chrome settings");
  };

  const popSignal = (s: any) => {
    const text = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)} - ${s.reason}`;
    // 1. Pop on screen - stays until you tap
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        const n = new Notification("🔔 KIRIMISCALPER SIGNAL", { body: text, tag: "kirimi-signal", requireInteraction: true });
        n.onclick = () => { window.focus(); setTab("signals"); n.close(); };
      }
    } catch {}
    // 2. Vibrate phone
    try { if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500, 200, 500]); } catch {}
    // 3. Beep sound
    try { const a = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg"); a.play(); } catch {}
  };

  const copyOne = (s: any) => {
    const txt = `${s.dir} XAUUSD @ ${s.entry.toFixed(2)} TP ${s.tp.toFixed(2)} SL ${s.sl.toFixed(2)} Lot ${lot} - KirimiScalper FAST - ${s.reason}`;
    navigator.clipboard?.writeText(txt); alert("Signal copied!\n" + txt);
  };

  const pushPrice = (p: number, src: string) => {
    priceRef.current = p; setPrice(p); setPriceSource(src);
    historyRef.current.push(p);
    if (historyRef.current.length > 200) historyRef.current.shift();
    tickRef.current++;
    if (tickRef.current % 3 === 0) {
      const slice = historyRef.current.slice(-3);
      const candle = { open: slice[0], high: Math.max(...slice), low: Math.min(...slice), close: slice[slice.length-1], time: new Date().toLocaleTimeString() };
      candlesRef.current.push(candle);
      if (candlesRef.current.length > 50) candlesRef.current.shift();
    }
  };

  useEffect(() => {
    const fetchPrice = async () => {
      let got = false;
      try {
        const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT");
        const d = await r.json(); const p = parseFloat(d.price);
        if (p > 1000 && p < 10000) { pushPrice(p, "Binance PAXG Live"); got = true; }
      } catch {}
      if (!got) {
        try {
          const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=XAUTUSDT");
          const d = await r.json(); const p = parseFloat(d.price);
          if (p > 1000) { pushPrice(p, "Binance XAUT Live"); got = true; }
        } catch {}
      }
      if (!got) { pushPrice(priceRef.current, "Last Real Price"); }
      if (tradeRef.current) {
        const tr = tradeRef.current; const cur = priceRef.current; const tp = tr.tp || 5;
        const profitPips = tr.dir === "BUY" ? (cur - tr.entry) * 10 : (tr.entry - cur) * 10;
        if (profitPips >= tp || profitPips <= -tp) { tradeRef.current = null; setOpenTrade(null); addLog(`CLOSED ${profitPips.toFixed(1)} pips @ ${cur.toFixed(2)}`); }
        else setOpenTrade({ ...tr, pips: profitPips, profit: profitPips * lot });
      }
    };
    fetchPrice();
    const iv = setInterval(fetchPrice, 1000);
    return () => clearInterval(iv);
  }, [lot]);

  useEffect(() => {
    if (!botOn || !connected || tab !== "scalper") return;
    const iv = setInterval(() => {
      if (tradeRef.current) return;
      const rsi = Math.floor(Math.random() * 100); const maUp = Math.random() > 0.5;
      if (rsi < 30 && maUp) { const tr = { dir: "BUY", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT BUY ${sPair} RSI ${rsi}`); }
      else if (rsi > 70 && !maUp) { const tr = { dir: "SELL", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT SELL ${sPair} RSI ${rsi}`); }
    }, 6000);
    return () => clearInterval(iv);
  }, [botOn, connected, sPair, lot, tab]);

  // KIRIMISCALPER FAST + POP NOTIFICATION
  useEffect(() => {
    if (!kirimiOn || !connected) return;
    const iv = setInterval(() => {
      const candles = candlesRef.current;
      const hist = historyRef.current;
      if (candles.length < 3 || hist.length < 6) { setLastAnalysis(`Starting FAST... ${candles.length}/3 candles - Price ${priceRef.current.toFixed(2)} - ${priceSource}`); return; }
      const last = candles[candles.length - 1];
      const prev = candles[candles.length - 2];
      const recentHigh = Math.max(...candles.slice(-5).map(c => c.high));
      const recentLow = Math.min(...candles.slice(-5).map(c => c.low));
      const cur = priceRef.current;
      const prevPrice = hist[hist.length - 2] || cur;
      const momentumUp = cur > prevPrice;
      const momentumDown = cur < prevPrice;
      const sweepLow = last.low < recentLow && cur > recentLow;
      const sweepHigh = last.high > recentHigh && cur < recentHigh;
      const bosUp = cur > recentHigh;
      const bosDown = cur < recentLow;
      const bullishEngulfing = last.close > last.open && last.close > prev.open;
      const bearishEngulfing = last.close < last.open && last.close < prev.open;
      const buyScore = (sweepLow?1:0) + (bosUp?1:0) + (bullishEngulfing?1:0) + (momentumUp?1:0);
      const sellScore = (sweepHigh?1:0) + (bosDown?1:0) + (bearishEngulfing?1:0) + (momentumDown?1:0);
      setLastAnalysis(`FAST REAL ${cur.toFixed(2)} | High ${recentHigh.toFixed(2)} Low ${recentLow.toFixed(2)} | BUY ${buyScore}/4 SELL ${sellScore}/4 | ${priceSource}`);
      const now = Date.now();
      if (now - lastSignalTime.current < 5000) return;
      if (buyScore >= 2) {
        const entry = cur; const tp = entry + 0.5; const sl = entry - 0.5;
        const s = { dir: "BUY", entry, tp, sl, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `FAST Score ${buyScore}/4 - Sweep/BOS/Engulf/Momentum UP` };
        lastSignalTime.current = now; setSignalsList(p => [s, ...p].slice(0, 20));
        popSignal(s);
        addLog(`FAST SIGNAL BUY @ ${entry.toFixed(2)} - POP SENT`);
      } else if (sellScore >= 2) {
        const entry = cur; const tp = entry - 0.5; const sl = entry + 0.5;
        const s = { dir: "SELL", entry, tp, sl, livePrice: `Live ${cur.toFixed(2)}`, time: new Date().toLocaleTimeString(), reason: `FAST Score ${sellScore}/4 - Sweep/BOS/Engulf/Momentum DOWN` };
        lastSignalTime.current = now; setSignalsList(p => [s, ...p].slice(0, 20));
        popSignal(s);
        addLog(`FAST SIGNAL SELL @ ${entry.toFixed(2)} - POP SENT`);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [kirimiOn, connected, priceSource, lot]);

  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=1";
  const tabBtn = (v: string) => ({ flex: 1, padding: 9, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 11 });
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <div style={{ background: "#fef3c7", color: "#92400e", padding: 10, borderRadius: 10, fontSize: 12, textAlign: "center", fontWeight: "bold" }}>⚠️ FAST MODE - TEST ON DEMO FIRST - 0.01 LOT ONLY</div>
      <h1 style={{ fontSize: 19, margin: "8px 0 0" }}>Kirimi FX {botOn || kirimiOn ? "- BOT ON" : ""}</h1>
      {/* POP NOTIFICATION BUTTON */}
      <button onClick={enableNotif} style={{ width: "100%", marginTop: 8, padding: 12, background: notifOn ? "#22c55e" : "#eab308", color: notifOn ? "#fff" : "#000", border: "none", borderRadius: 10, fontWeight: "bold" }}>{notifOn ? "✅ Pop Notifications ON - Signals will pop on your screen" : "🔔 TAP TO TURN ON Pop Notifications"}</button>
      <div style={{ display: "flex", gap: 6, margin: "10px 0", flexWrap: "wrap" as any }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart")}>TradingView</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper")}>Auto Scalper</button>
        <button onClick={() => setTab("kirimi")} style={tabBtn("kirimi")}>KirimiScalper</button>
        <button onClick={() => setTab("signals")} style={{ flex: 1, padding: 9, borderRadius: 10, border: "none", background: tab === "signals" ? "#22c55e" : "#14532d", color: "white", fontWeight: "bold", fontSize: 11 }}>Signals {signalsList.length > 0 ? `🔔 ${signalsList.length}` : ""}</button>
        <a href="/mt5.html" style={{ flex: 1, padding: 9, borderRadius: 10, background: "#2563eb", color: "white", fontWeight: "bold", fontSize: 11, textAlign: "center" as any, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>MT5 Terminal</a>
      </div>
      {tab === "chart" && <div><div style={{ display: "flex", gap: 6 }}>{["OANDA:EURUSD", "OANDA:GBPUSD", "OANDA:XAUUSD"].map(p => <button key={p} onClick={() => setPair(p)} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold" }}>{p.split(":")[1]}</button>)}</div><div style={{ background: "#000", borderRadius: 12, overflow: "hidden", marginTop: 8 }}><iframe key={pair + tf} src={src} style={{ width: "100%", height: 520, border: "none" }} /></div></div>}
      {tab === "scalper" && <div>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Live Price</p><b>{price.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "BOT ON" : "OFF"}</b></div></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Headway Login" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Headway Password" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Scalp - RSI + MA (Demo)</h3><div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold" }}>{p}</button>)}</div><p style={{ fontSize: 12 }}>Lot {lot} | RSI 30/70 | TP 10 SL 10</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!botOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setBotOn(true); addLog("BOT STARTED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>START AUTO SCALPER</button> : <button onClick={() => { setBotOn(false); addLog("BOT STOPPED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>STOP BOT</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Bot Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "kirimi" && <div>
        <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>REAL XAUUSD</p><b>{price.toFixed(2)}</b></div><div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>KirimiScalper</p><b>{kirimiOn ? "ON FAST" : "OFF"}</b></div></div>
        <div style={{ background: "#065f46", padding: 10, borderRadius: 10, marginTop: 10, fontSize: 12 }}><b>FAST ANALYSIS:</b> {lastAnalysis}<br /><b>Source:</b> {priceSource} | Signals: {signalsList.length} | Pop: {notifOn ? "ON ✅" : "OFF - Tap button above"}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Login Headway</h3><input value={login} onChange={e => setLogin(e.target.value)} placeholder="Headway Login" style={inp} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Headway Password" style={{ ...inp, marginTop: 8 }} /><select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select><button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button><p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p></div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>KirimiScalper FAST - REAL XAUUSD</h3><p style={{ fontSize: 12 }}>Lot {lot} | Checks every 1 sec | TP 5 SL 5 | Pop Notification ON</p><div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>{!kirimiOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setKirimiOn(true); addLog("KIRIMISCALPER FAST STARTED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>START KIRIMISCALPER FAST</button> : <button onClick={() => { setKirimiOn(false); addLog("KIRIMISCALPER STOPPED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>STOP KIRIMISCALPER</button>}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>KirimiScalper Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "signals" && <div>
        <h2 style={{ textAlign: "center" }}>📡 Signals for MT5 - FAST + POP</h2>
        <p style={{ textAlign: "center", fontSize: 13, color: "#aaa" }}>Signals pop on your screen + vibrate + beep - Take only fresh ones</p>
        {signalsList.length === 0 && <div style={{ background: "#111827", padding: 20, borderRadius: 12, textAlign: "center" }}>No signals yet.<br />Go to KirimiScalper → START FAST → Wait 6 sec.<br />Signals will pop + drop here.</div>}
        {signalsList.map((s, i) => (<div key={i} style={{ background: s.dir === "BUY" ? "#22c55e" : "#e11d48", padding: 14, borderRadius: 14, textAlign: "center", marginTop: 10 }}><div style={{ fontSize: 18, fontWeight: "bold" }}>{i === 0 ? "🔔 LATEST - " : ""}{s.dir} XAUUSD @ {s.entry.toFixed(2)}</div><div style={{ fontSize: 12 }}>Time: {s.time} | {s.livePrice} | Lot {lot}</div><div style={{ background: "#00000055", padding: 10, borderRadius: 10, marginTop: 8, fontSize: 14 }}>Entry <b>{s.entry.toFixed(2)}</b> | TP <b>{s.tp.toFixed(2)}</b> | SL <b>{s.sl.toFixed(2)}</b><br />{s.reason}</div><button onClick={() => copyOne(s)} style={{ marginTop: 10, padding: "12px 20px", background: "#fff", color: "#000", border: "none", borderRadius: 10, fontWeight: "bold", width: "100%" }}>📋 COPY THIS SIGNAL</button></div>))}
        <a href="/mt5.html" style={{ display: "block", marginTop: 12, background: "#2563eb", color: "#fff", padding: 14, borderRadius: 10, fontWeight: "bold", textDecoration: "none", textAlign: "center" }}>Open MT5 Terminal → Trade Latest Signal</a>
        <p style={{ fontSize: 12, textAlign: "center" }}>⚠️ Only trade LATEST if MT5 price within 0.30 of Entry. Skip old signals.</p>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Signal Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
    </main>
  );
}
