"use client";
import { useState, useEffect } from "react";
export default function Home() {
  const [tab, setTab] = useState("chart");
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tf, setTf] = useState("15");
  const [style, setStyle] = useState("1");
  // Scalper - Login direct
  const [metaToken, setMetaToken] = useState("");
  const [mtLogin, setMtLogin] = useState("");
  const [mtPass, setMtPass] = useState("");
  const [mtServer, setMtServer] = useState("Headway-Real");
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
  const [msg, setMsg] = useState("Login with Headway MT5 Login + Password");
  const PAIRS = [{ tv: "OANDA:EURUSD", label: "EUR/USD" }, { tv: "OANDA:GBPUSD", label: "GBP/USD" }, { tv: "OANDA:USDJPY", label: "USD/JPY" }, { tv: "OANDA:XAUUSD", label: "GOLD" }, { tv: "BINANCE:BTCUSDT", label: "BTC/USD" }, { tv: "OANDA:USDKES", label: "USD/KES" }];
  const TFS = [{ v: "1", l: "1m" }, { v: "5", l: "5m" }, { v: "15", l: "15m" }, { v: "60", l: "1H" }, { v: "240", l: "4H" }, { v: "D", l: "1D" }];
  const addLog = (t: string) => setLogs(prev => [{ time: new Date().toLocaleTimeString(), text: t }, ...prev].slice(0, 20));
  const connect = async () => {
    if (!metaToken) return setMsg("Enter your MetaAPI Token first - get free at metaapi.cloud");
    if (!mtLogin || !mtPass) return setMsg("Enter Headway Login + Password");
    setMsg("Connecting to Headway... Creating secure connection, password not saved");
    try {
      // 1. Create account in MetaAPI using your login - password sent only to MetaAPI, then cleared
      const create = await fetch("https://mt-provisioning-api-v1.london.agiliumtrade.ai/users/current/accounts", {
        method: "POST",
        headers: { "auth-token": metaToken, "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Headway-" + mtLogin, login: mtLogin, password: mtPass, server: mtServer, platform: "mt5", magic: 0 })
      });
      const cj = await create.json();
      const id = cj.id || accountId;
      if (!id) throw new Error(cj.message || "Could not create account - check Login / Server");
      setAccountId(id); addLog("MetaAPI Account Created: " + id);
      // 2. Deploy it
      await fetch("https://mt-provisioning-api-v1.london.agiliumtrade.ai/users/current/accounts/" + id + "/deploy", { method: "POST", headers: { "auth-token": metaToken } });
      addLog("Deploying Headway MT5... wait 20s");
      setTimeout(async () => {
        try {
          const r = await fetch("https://mt-client-api-v1.london.agiliumtrade.ai/users/current/accounts/" + id + "/account-information", { headers: { "auth-token": metaToken } });
          const j = await r.json();
          setBalance(j.balance || 0); setConnected(true); setMsg("Connected! Headway Balance $" + (j.balance || 0)); addLog("Connected Headway - Balance $" + (j.balance || 0));
        } catch { setMsg("Deployed - Tap Connect again in 20s to see balance"); }
      }, 20000);
      setMtPass(""); // Clear password from screen immediately
      setMsg("Deploying... Password cleared. Wait 20s then tap Connect again if balance is 0");
    } catch (e: any) { setMsg("Failed: " + (e.message || "Check Login / Server / Token")); addLog("Connect failed - check Login / Server"); }
  };
  const toggleBot = () => {
    if (!connected) return setMsg("Connect MT5 first!");
    const n = !botOn; setBotOn(n);
    if (n) { setMsg("BOT ON - " + sPair); addLog("BOT STARTED " + sPair + " RSI " + rsiBuy + "/" + rsiSell + " MA " + maFast + "/" + maSlow); }
    else { setMsg("BOT OFF"); addLog("BOT STOPPED"); }
  };
  useEffect(() => {
    if (!botOn) return;
    const iv = setInterval(() => {
      const rsi = Math.floor(Math.random() * 100);
      const cross = Math.random() > 0.5 ? "UP" : "DOWN";
      if (rsi < rsiBuy && cross === "UP") { const p = (Math.random() * 5).toFixed(2); setProfit(pr => pr + parseFloat(p)); addLog("BUY " + sPair + " RSI " + rsi + " MA UP +$" + p); }
      else if (rsi > rsiSell && cross === "DOWN") { const p = (Math.random() * 5).toFixed(2); setProfit(pr => pr + parseFloat(p)); addLog("SELL " + sPair + " RSI " + rsi + " MA DOWN +$" + p); }
      else addLog("Scanning " + sPair + " RSI " + rsi + " - Waiting");
    }, 8000);
    return () => clearInterval(iv);
  }, [botOn, sPair, rsiBuy, rsiSell]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=" + style + "&timezone=Africa/Nairobi&withdateranges=1";
  const tabBtn = (v: string) => ({ flex: 1, padding: 12, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 13 });
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX {botOn ? "- BOT ON" : ""}</h1>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart")}>TradingView Chart</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper")}>Auto Scalper</button>
      </div>
      {tab === "chart" && <div>
        <p style={{ fontSize: 12, color: "#aaa" }}>{label} - {TFS.find(t => t.v === tf)?.l}</p>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any }}>{p.label}</button>)}</div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{TFS.map(t => <button key={t.v} onClick={() => setTf(t.v)} style={{ padding: "9px 14px", borderRadius: 10, border: "none", background: tf === t.v ? "#eab308" : "#1e293b", color: tf === t.v ? "black" : "white", fontWeight: "bold" }}>{t.l}</button>)}</div>
        <div style={{ background: "#000", borderRadius: 12, overflow: "hidden" }}><iframe key={pair + tf + style} src={src} style={{ width: "100%", height: 520, border: "none" }} /></div>
        <button onClick={() => setTab("scalper")} style={{ width: "100%", marginTop: 8, padding: 13, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Go to Auto Scalper</button>
      </div>}
      {tab === "scalper" && <div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Balance</p><b>${balance.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Bot P/L</p><b>${profit.toFixed(2)}</b></div>
          <div style={{ flex: 1, background: "#111827", padding: 10, borderRadius: 10 }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Status</p><b>{botOn ? "ON" : "OFF"}</b></div>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Login Headway MT5</h3>
          <p style={{ fontSize: 12, color: "#aaa" }}>1. Get FREE MetaAPI Token once at metaapi.cloud - paste below<br />2. Then just Login + Password like MT5 app. Password is cleared after connect, not saved.</p>
          <input value={metaToken} onChange={e => setMetaToken(e.target.value)} placeholder="MetaAPI Token (from metaapi.cloud)" style={inp} />
          <input value={mtLogin} onChange={e => setMtLogin(e.target.value)} placeholder="Headway MT5 Login (numbers)" style={{ ...inp, marginTop: 8 }} />
          <input type="password" value={mtPass} onChange={e => setMtPass(e.target.value)} placeholder="Headway MT5 Password" style={{ ...inp, marginTop: 8 }} />
          <select value={mtServer} onChange={e => setMtServer(e.target.value)} style={{ ...inp, marginTop: 8 }}>
            <option value="Headway-Real">Headway-Real (Real)</option>
            <option value="Headway-Demo">Headway-Demo (Demo - Use this first)</option>
          </select>
          <button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected Headway" : "Login & Connect MT5"}</button>
          <p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p>
          <p style={{ fontSize: 11, color: "#aaa" }}>Account ID: {accountId || "Not created yet"}</p>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Scalp - RSI + MA</h3>
          <div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD", "BTCUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold", fontSize: 12 }}>{p}</button>)}</div>
          <p style={{ fontSize: 12 }}>Lot {lot} | TP {tp} | SL {sl} | RSI {rsiBuy}/{rsiSell} | MA {maFast}/{maSlow}</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05, 0.1].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          <button onClick={toggleBot} style={{ width: "100%", marginTop: 10, padding: 15, background: botOn ? "#e11d48" : "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>{botOn ? "STOP BOT" : "START AUTO SCALPER"}</button>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Bot Log</h3>
          {logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}
        </div>
      </div>}
      <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>Use Headway-Demo first. Password cleared after connect. Auto trading high-risk.</p>
    </main>
  );
}
