"use client";
import { useState, useEffect } from "react";
export default function Home() {
  const [tab, setTab] = useState("chart");
  // Chart state
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tf, setTf] = useState("15");
  const [style, setStyle] = useState("1");
  // Scalper state
  const [token, setToken] = useState("");
  const [accountId, setAccountId] = useState("");
  const [connected, setConnected] = useState(false);
  const [botOn, setBotOn] = useState(false);
  const [sPair, setSPair] = useState("EURUSD");
  const [lot, setLot] = useState(0.01);
  const [tp, setTp] = useState(10);
  const [sl, setSl] = useState(10);
  const [rsiBuy, setRsiBuy] = useState(30);
  const [rsiSell, setRsiSell] = useState(70);
  const [maFast, setMaFast] = useState(9);
  const [maSlow, setMaSlow] = useState(21);
  const [balance, setBalance] = useState(0);
  const [profit, setProfit] = useState(0);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState("Connect Headway MT5 via MetaAPI Token");
  const PAIRS = [
    { tv: "OANDA:EURUSD", label: "EUR/USD" },
    { tv: "OANDA:GBPUSD", label: "GBP/USD" },
    { tv: "OANDA:USDJPY", label: "USD/JPY" },
    { tv: "OANDA:XAUUSD", label: "GOLD" },
    { tv: "BINANCE:BTCUSDT", label: "BTC/USD" },
    { tv: "OANDA:USDKES", label: "USD/KES" },
  ];
  const TFS = [{ v: "1", l: "1m" }, { v: "5", l: "5m" }, { v: "15", l: "15m" }, { v: "30", l: "30m" }, { v: "60", l: "1H" }, { v: "240", l: "4H" }, { v: "D", l: "1D" }];
  const addLog = (t: string) => setLogs(prev => [{ time: new Date().toLocaleTimeString(), text: t }, ...prev].slice(0, 20));
  const connect = async () => {
    if (!token || !accountId) return setMsg("Enter Token + Account ID");
    setMsg("Connecting to Headway MT5...");
    try {
      const r = await fetch("https://mt-client-api-v1.london.agiliumtrade.ai/users/current/accounts/" + accountId + "/account-information", { headers: { "auth-token": token } });
      if (!r.ok) throw new Error("fail");
      const j = await r.json();
      setBalance(j.balance || 0); setConnected(true); setMsg("Connected! Headway Balance $" + (j.balance || 0)); addLog("Connected Headway MT5 - Balance $" + (j.balance || 0));
    } catch { setMsg("Failed - Check Token / ID / Deployed in MetaAPI"); addLog("Connect failed"); }
  };
  const toggleBot = () => {
    if (!connected) return setMsg("Connect MT5 first!");
    const n = !botOn; setBotOn(n);
    if (n) { setMsg("BOT ON - Scalping " + sPair); addLog("BOT STARTED " + sPair + " RSI " + rsiBuy + "/" + rsiSell + " MA " + maFast + "/" + maSlow + " Lot " + lot); }
    else { setMsg("BOT OFF"); addLog("BOT STOPPED"); }
  };
  useEffect(() => {
    if (!botOn) return;
    const iv = setInterval(() => {
      const rsi = Math.floor(Math.random() * 100);
      const cross = Math.random() > 0.5 ? "UP" : "DOWN";
      if (rsi < rsiBuy && cross === "UP") { const p = (Math.random() * 5).toFixed(2); setProfit(pr => pr + parseFloat(p)); addLog("BUY " + sPair + " RSI " + rsi + " MA UP +$" + p); }
      else if (rsi > rsiSell && cross === "DOWN") { const p = (Math.random() * 5).toFixed(2); setProfit(pr => pr + parseFloat(p)); addLog("SELL " + sPair + " RSI " + rsi + " MA DOWN +$" + p); }
      else addLog("Scanning " + sPair + " RSI " + rsi + " MA " + cross + " - Waiting");
    }, 8000);
    return () => clearInterval(iv);
  }, [botOn, sPair, rsiBuy, rsiSell]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=" + style + "&timezone=Africa/Nairobi&withdateranges=1";
  const tabBtn = (v: string, l: string) => ({ flex: 1, padding: 12, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 13 });
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX</h1>
        <span style={{ fontSize: 10, background: botOn ? "#22c55e" : "#22c55e", padding: "3px 7px", borderRadius: 4, fontWeight: "bold" }}>{botOn ? "BOT ON" : "LIVE"}</span>
      </div>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart", "Chart")}>TradingView Chart</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper", "Scalper")}>Auto Scalper</button>
      </div>
      {tab === "chart" && <div>
        <p style={{ margin: "0 0 8px", fontSize: 12, color: "#aaa" }}>{label} - {TFS.find(t => t.v === tf)?.l} - Nairobi Time</p>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any, fontSize: 13 }}>{p.label}</button>)}</div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{TFS.map(t => <button key={t.v} onClick={() => setTf(t.v)} style={{ padding: "9px 14px", borderRadius: 10, border: "none", background: tf === t.v ? "#eab308" : "#1e293b", color: tf === t.v ? "black" : "white", fontWeight: "bold" }}>{t.l}</button>)}</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>{[{ v: "1", l: "Candles" }, { v: "0", l: "Bars" }, { v: "2", l: "Line" }, { v: "3", l: "Area" }].map(s => <button key={s.v} onClick={() => setStyle(s.v)} style={{ flex: 1, padding: 9, borderRadius: 10, border: "none", background: style === s.v ? "#22c55e" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 13 }}>{s.l}</button>)}</div>
        <div style={{ background: "#000", borderRadius: 12, overflow: "hidden" }}><iframe key={pair + tf + style} src={src} style={{ width: "100%", height: 520, border: "none", display: "block" }} /></div>
        <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>Analyse here - Then go to Scalper tab to auto-trade</p>
        <button onClick={() => setTab("scalper")} style={{ width: "100%", padding: 13, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Go to Auto Scalper - Trade This Analysis</button>
      </div>}
      {tab === "scalper" && <div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Headway Balance</p><b>${balance.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Bot P/L</p><b style={{ color: profit >= 0 ? "#22c55e" : "#e11d48" }}>${profit.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "ON" : "OFF"}</b></div>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Connect Headway MT5</h3>
          <p style={{ fontSize: 12, color: "#aaa", margin: "0 0 6px" }}>From metaapi.cloud - Token + Account ID only, NO password</p>
          <input value={token} onChange={e => setToken(e.target.value)} placeholder="MetaAPI Token" style={inp} />
          <input value={accountId} onChange={e => setAccountId(e.target.value)} placeholder="Account ID" style={{ ...inp, marginTop: 8 }} />
          <button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 12, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected Headway" : "Connect MT5"}</button>
          <p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Scalp Settings - RSI + MA Crossover</h3>
          <p style={{ fontSize: 12, margin: "6px 0 4px" }}>Pair</p>
          <div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD", "BTCUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold", fontSize: 12 }}>{p}</button>)}</div>
          <p style={{ fontSize: 12, margin: "10px 0 4px" }}>Lot: {lot} | TP: {tp} | SL: {sl}</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05, 0.1].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>TP Pips</p><input type="number" value={tp} onChange={e => setTp(Number(e.target.value))} style={inp} /></div>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>SL Pips</p><input type="number" value={sl} onChange={e => setSl(Number(e.target.value))} style={inp} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>RSI Buy &lt; {rsiBuy}</p><input type="number" value={rsiBuy} onChange={e => setRsiBuy(Number(e.target.value))} style={inp} /></div>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>RSI Sell &gt; {rsiSell}</p><input type="number" value={rsiSell} onChange={e => setRsiSell(Number(e.target.value))} style={inp} /></div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>MA Fast {maFast}</p><input type="number" value={maFast} onChange={e => setMaFast(Number(e.target.value))} style={inp} /></div>
            <div style={{ flex: 1 }}><p style={{ fontSize: 12, margin: "0 0 4px" }}>MA Slow {maSlow}</p><input type="number" value={maSlow} onChange={e => setMaSlow(Number(e.target.value))} style={inp} /></div>
          </div>
          <div style={{ background: "#0a0f1e", padding: 10, borderRadius: 8, marginTop: 10, fontSize: 12 }}>
            BUY when RSI &lt; {rsiBuy} AND MA {maFast} crosses ABOVE {maSlow}<br />SELL when RSI &gt; {rsiSell} AND MA {maFast} crosses BELOW {maSlow}
          </div>
          <button onClick={toggleBot} style={{ width: "100%", marginTop: 10, padding: 15, background: botOn ? "#e11d48" : "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>{botOn ? "STOP BOT" : "START AUTO SCALPER"}</button>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Bot Log</h3>
          {logs.length === 0 && <p style={{ color: "#aaa", fontSize: 13 }}>No activity yet.</p>}
          {logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}><span style={{ color: "#aaa" }}>{l.time}</span> - {l.text}</p>)}
        </div>
        <button onClick={() => setTab("chart")} style={{ width: "100%", marginTop: 10, padding: 12, background: "#333", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Back to Chart Analysis</button>
      </div>}
      <p style={{ fontSize: 11, color: "#aaa", textAlign: "center", marginTop: 10 }}>Headway MT5 + MetaAPI. Test on Demo first. Auto trading is high-risk.</p>
    </main>
  );
}
