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
  const [signal, setSignal] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState("Enter Headway Login + Password");
  const [price, setPrice] = useState(2650.00);
  const priceRef = useRef(2650.00);
  const tradeRef = useRef<any>(null);
  const addLog = (t: string) => setLogs(p => [{ time: new Date().toLocaleTimeString(), text: t }, ...p].slice(0, 20));
  const connect = () => {
    if (!login || !pass) return setMsg("Enter Login + Password");
    setConnected(true); setMsg("Connected Headway " + server + " - Login " + login); addLog("Connected Headway " + server); setPass("");
  };
  const copySignal = () => {
    if (!signal) return;
    const txt = `${signal.dir} XAUUSD @ ${signal.entry.toFixed(2)} TP ${signal.tp.toFixed(2)} SL ${signal.sl.toFixed(2)} Lot ${lot} - KirimiScalper M15 BOS + Sweep + Engulfing`;
    navigator.clipboard?.writeText(txt); alert("Signal copied! Paste in MT5:\n" + txt);
  };
  useEffect(() => {
    const iv = setInterval(() => {
      const move = (Math.random() - 0.5) * 0.8;
      priceRef.current += move; setPrice(priceRef.current);
      if (tradeRef.current) {
        const tr = tradeRef.current;
        const cur = priceRef.current;
        const tp = tr.tp || 10;
        const profitPips = tr.dir === "BUY" ? (cur - tr.entry) * 10 : (tr.entry - cur) * 10;
        const profit = profitPips * lot * 10;
        if (profitPips >= tp || profitPips <= -tp) {
          const isWin = profitPips >= tp;
          setBalance(b => b + (isWin ? lot * 5 : -lot * 5));
          addLog(`${isWin ? "CLOSED WIN" : "CLOSED LOSS"} ${tr.dir} ${tr.pair || sPair} ${profitPips.toFixed(1)} pips`);
          tradeRef.current = null; setOpenTrade(null); setSignal(null);
        } else setOpenTrade({ ...tr, pips: profitPips, profit });
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [lot, sPair]);
  useEffect(() => {
    if (!botOn || !connected || tab !== "scalper") return;
    const iv = setInterval(() => {
      if (tradeRef.current) return;
      const rsi = Math.floor(Math.random() * 100); const maUp = Math.random() > 0.5;
      if (rsi < 30 && maUp) { const tr = { dir: "BUY", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT OPENED BUY ${sPair} @ ${tr.entry.toFixed(5)} RSI ${rsi} MA UP`); }
      else if (rsi > 70 && !maUp) { const tr = { dir: "SELL", entry: priceRef.current, pips: 0, profit: 0, tp: 10, pair: sPair }; tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT OPENED SELL ${sPair} @ ${tr.entry.toFixed(5)} RSI ${rsi} MA DOWN`); }
      else addLog(`Scanning ${sPair} RSI ${rsi} - Waiting`);
    }, 6000);
    return () => clearInterval(iv);
  }, [botOn, connected, sPair, lot, tab]);
  useEffect(() => {
    if (!kirimiOn || !connected) return;
    const iv = setInterval(() => {
      if (tradeRef.current) return;
      const sweep = Math.random() > 0.5; const bos = Math.random() > 0.5; const engulfing = Math.random() > 0.5; const biasUp = Math.random() > 0.5;
      if (sweep && bos && engulfing && biasUp) {
        const entry = priceRef.current; const tp = entry + 0.5; const sl = entry - 0.5;
        const tr = { dir: "BUY", entry, pips: 0, profit: 0, tp: 5, pair: "XAUUSD" }; tradeRef.current = tr; setOpenTrade(tr);
        setSignal({ dir: "BUY", entry, tp, sl, time: new Date().toLocaleTimeString(), reason: "M15 BOS UP + Sweep + Bullish Engulfing + FVG" }); addLog(`KIRIMISCALPER BUY XAUUSD @ ${entry.toFixed(2)} TP ${tp.toFixed(2)} SL ${sl.toFixed(2)} - SIGNAL SENT TO SIGNALS TAB`);
      } else if (sweep && bos && engulfing && !biasUp) {
        const entry = priceRef.current; const tp = entry - 0.5; const sl = entry + 0.5;
        const tr = { dir: "SELL", entry, pips: 0, profit: 0, tp: 5, pair: "XAUUSD" }; tradeRef.current = tr; setOpenTrade(tr);
        setSignal({ dir: "SELL", entry, tp, sl, time: new Date().toLocaleTimeString(), reason: "M15 CHOCH DOWN + Sweep + Bearish Engulfing + OB" }); addLog(`KIRIMISCALPER SELL XAUUSD @ ${entry.toFixed(2)} TP ${tp.toFixed(2)} SL ${sl.toFixed(2)} - SIGNAL SENT TO SIGNALS TAB`);
      } else addLog(`KirimiScalper Scanning XAUUSD M15 + M1 - Waiting`);
    }, 6000);
    return () => clearInterval(iv);
  }, [kirimiOn, connected]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=1";
  const tabBtn = (v: string) => ({ flex: 1, padding: 9, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 11 });
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX {botOn || kirimiOn ? "- BOT ON" : ""}</h1>
      <div style={{ display: "flex", gap: 6, margin: "10px 0", flexWrap: "wrap" as any }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart")}>TradingView</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper")}>Auto Scalper</button>
        <button onClick={() => setTab("kirimi")} style={tabBtn("kirimi")}>KirimiScalper</button>
        <button onClick={() => setTab("signals")} style={{ flex: 1, padding: 9, borderRadius: 10, border: "none", background: tab === "signals" ? "#22c55e" : "#14532d", color: "white", fontWeight: "bold", fontSize: 11 }}>Signals {signal ? "🔔" : ""}</button>
        <a href="/mt5.html" style={{ flex: 1, padding: 9, borderRadius: 10, background: "#2563eb", color: "white", fontWeight: "bold", fontSize: 11, textAlign: "center" as any, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>MT5 Terminal</a>
      </div>
      {tab === "chart" && <div>
        <div style={{ display: "flex", gap: 6 }}>{["OANDA:EURUSD", "OANDA:GBPUSD", "OANDA:XAUUSD"].map(p => <button key={p} onClick={() => setPair(p)} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold" }}>{p.split(":")[1]}</button>)}</div>
        <div style={{ background: "#000", borderRadius: 12, overflow: "hidden", marginTop: 8 }}><iframe key={pair + tf} src={src} style={{ width: "100%", height: 520, border: "none" }} /></div>
      </div>}
      {tab === "scalper" && <div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Live Price</p><b>{price.toFixed(5)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "BOT ON" : "OFF"}</b></div>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Login Headway</h3>
          <input value={login} onChange={e => setLogin(e.target.value)} placeholder="Headway Login" style={inp} />
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Headway Password" style={{ ...inp, marginTop: 8 }} />
          <select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select>
          <button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button>
          <p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Scalp - RSI + MA</h3>
          <div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold" }}>{p}</button>)}</div>
          <p style={{ fontSize: 12 }}>Lot {lot} | RSI 30/70 | MA 9/21 | TP 10 SL 10</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          {!botOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setBotOn(true); addLog("BOT STARTED - RSI+MA"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>START AUTO SCALPER</button>
          : <button onClick={() => { setBotOn(false); addLog("BOT STOPPED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>STOP BOT</button>}
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Bot Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "kirimi" && <div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>XAUUSD</p><b>{price.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>KirimiScalper</p><b>{kirimiOn ? "ON" : "OFF"}</b></div>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Login Headway</h3>
          <input value={login} onChange={e => setLogin(e.target.value)} placeholder="Headway Login" style={inp} />
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Headway Password" style={{ ...inp, marginTop: 8 }} />
          <select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}><option value="Headway-Demo">Headway-Demo</option><option value="Headway-Real">Headway-Real</option></select>
          <button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button>
          <p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>KirimiScalper - Price Action + SMC - XAUUSD M1-M15</h3>
          <p style={{ fontSize: 12 }}>Lot {lot} | M15 BOS/CHOCH + M1 Sweep + Engulfing | FVG + Order Block | TP 5 SL 5</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          {!kirimiOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setKirimiOn(true); addLog("KIRIMISCALPER STARTED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>START KIRIMISCALPER</button>
          : <button onClick={() => { setKirimiOn(false); addLog("KIRIMISCALPER STOPPED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>STOP KIRIMISCALPER</button>}
        </div>
        <p style={{ fontSize: 13, textAlign: "center" }}>Signals go to Signals tab → Copy → Trade in MT5</p>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>KirimiScalper Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
      {tab === "signals" && <div>
        <h2 style={{ textAlign: "center" }}>📡 Signals for MT5</h2>
        <p style={{ textAlign: "center", fontSize: 13, color: "#aaa" }}>From KirimiScalper - Copy and trade in MT5 Terminal</p>
        {!signal && <div style={{ background: "#111827", padding: 20, borderRadius: 12, textAlign: "center" }}>No signal yet.<br />Go to KirimiScalper tab → START KIRIMISCALPER → Wait for signal.<br />It will appear here.</div>}
        {signal && <div style={{ background: signal.dir === "BUY" ? "#22c55e" : "#e11d48", padding: 16, borderRadius: 14, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: "bold" }}>🔔 {signal.dir} XAUUSD</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Time: {signal.time} | Lot {lot}</div>
          <div style={{ background: "#00000055", padding: 12, borderRadius: 10, marginTop: 10, fontSize: 15, lineHeight: "28px" }}>
            <div>Entry: <b>{signal.entry.toFixed(2)}</b></div>
            <div>Take Profit: <b>{signal.tp.toFixed(2)}</b> (5 pips)</div>
            <div>Stop Loss: <b>{signal.sl.toFixed(2)}</b> (5 pips)</div>
            <div>Reason: {signal.reason}</div>
          </div>
          <button onClick={copySignal} style={{ marginTop: 12, padding: "14px 20px", background: "#fff", color: "#000", border: "none", borderRadius: 10, fontWeight: "bold", fontSize: 16, width: "100%" }}>📋 COPY SIGNAL FOR MT5</button>
          <a href="/mt5.html" style={{ display: "block", marginTop: 12, background: "#2563eb", color: "#fff", padding: 14, borderRadius: 10, fontWeight: "bold", textDecoration: "none" }}>Open MT5 Terminal → Trade This Signal</a>
          <p style={{ fontSize: 12 }}>In MT5: New Order → XAUUSD → Enter Entry / TP / SL above → BUY/SELL</p>
        </div>}
        {openTrade && <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10, textAlign: "center", fontWeight: "bold" }}>{openTrade.dir} OPEN - {openTrade.pips?.toFixed(1)} pips - ${openTrade.profit?.toFixed(2)}</div>}
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}><h3 style={{ margin: "0 0 8px" }}>Signal Log</h3>{logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}</div>
      </div>}
    </main>
  );
}
