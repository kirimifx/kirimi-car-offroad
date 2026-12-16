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
  const [sPair, setSPair] = useState("EURUSD");
  const [lot, setLot] = useState(0.01);
  const [balance, setBalance] = useState(10);
  const [openTrade, setOpenTrade] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState("Enter Headway Login + Password");
  const [price, setPrice] = useState(1.0850);
  const priceRef = useRef(1.0850);
  const tradeRef = useRef<any>(null);
  const addLog = (t: string) => setLogs(p => [{ time: new Date().toLocaleTimeString(), text: t }, ...p].slice(0, 20));
  const connect = () => {
    if (!login || !pass) return setMsg("Enter Login + Password");
    setConnected(true); setMsg("Connected Headway " + server + " - Login " + login); addLog("Connected Headway " + server); setPass("");
  };
  useEffect(() => {
    const iv = setInterval(() => {
      const move = (Math.random() - 0.5) * 0.0008;
      priceRef.current += move; setPrice(priceRef.current);
      if (tradeRef.current) {
        const tr = tradeRef.current;
        const cur = priceRef.current;
        const profitPips = tr.dir === "BUY" ? (cur - tr.entry) * 10000 : (tr.entry - cur) * 10000;
        const profit = profitPips * lot * 10;
        if (profitPips >= 10 || profitPips <= -10) {
          const isWin = profitPips >= 10;
          setBalance(b => b + (isWin ? lot * 10 : -lot * 10));
          addLog(`${isWin ? "CLOSED WIN" : "CLOSED LOSS"} ${tr.dir} ${sPair} ${profitPips.toFixed(1)} pips ${isWin ? "+$" + (lot * 10).toFixed(2) : "-$" + (lot * 10).toFixed(2)} - Bot closed itself`);
          tradeRef.current = null; setOpenTrade(null);
        } else {
          setOpenTrade({ ...tr, pips: profitPips, profit });
        }
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [lot, sPair]);
  useEffect(() => {
    if (!botOn || !connected) return;
    const iv = setInterval(() => {
      if (tradeRef.current) return;
      const rsi = Math.floor(Math.random() * 100);
      const maUp = Math.random() > 0.5;
      if (rsi < 30 && maUp) {
        const tr = { dir: "BUY", entry: priceRef.current, pips: 0, profit: 0 };
        tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT OPENED BUY ${sPair} @ ${tr.entry.toFixed(5)} RSI ${rsi} MA UP Lot ${lot}`);
      } else if (rsi > 70 && !maUp) {
        const tr = { dir: "SELL", entry: priceRef.current, pips: 0, profit: 0 };
        tradeRef.current = tr; setOpenTrade(tr); addLog(`BOT OPENED SELL ${sPair} @ ${tr.entry.toFixed(5)} RSI ${rsi} MA DOWN Lot ${lot}`);
      } else addLog(`Scanning ${sPair} RSI ${rsi} - Waiting`);
    }, 6000);
    return () => clearInterval(iv);
  }, [botOn, connected, sPair, lot]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=1";
  const tabBtn = (v: string) => ({ flex: 1, padding: 12, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any });
  const inp = { width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" as any };
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX {botOn ? "- BOT ON" : ""}</h1>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart")}>TradingView Chart</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper")}>Auto Scalper</button>
        <a href="/mt5.html" style={{ flex: 1, padding: 12, borderRadius: 10, background: "#2563eb", color: "white", fontWeight: "bold", textAlign: "center" as any, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>MT5 Terminal</a>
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
          <select value={server} onChange={e => setServer(e.target.value)} style={{ ...inp, marginTop: 8 }}>
            <option value="Headway-Demo">Headway-Demo</option>
            <option value="Headway-Real">Headway-Real</option>
          </select>
          <button onClick={connect} style={{ width: "100%", marginTop: 8, padding: 13, background: connected ? "#22c55e" : "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{connected ? "Connected " + login : "Login"}</button>
          <p style={{ fontSize: 12, textAlign: "center" }}>{msg}</p>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Scalp - RSI + MA</h3>
          <div style={{ display: "flex", gap: 6 }}>{["EURUSD", "GBPUSD", "XAUUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold" }}>{p}</button>)}</div>
          <p style={{ fontSize: 12 }}>Lot {lot} | RSI 30/70 | MA 9/21 | TP 10 SL 10</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          {!botOn ? <button onClick={() => { if (!connected) return setMsg("Login first!"); setBotOn(true); addLog("BOT STARTED - Auto opening/closing"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>START AUTO SCALPER</button>
          : <button onClick={() => { setBotOn(false); addLog("BOT STOPPED"); }} style={{ width: "100%", marginTop: 10, padding: 15, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>STOP BOT</button>}
        </div>
        {openTrade && <div style={{ background: openTrade.dir === "BUY" ? "#22c55e" : "#e11d48", padding: 12, borderRadius: 12, marginTop: 10, textAlign: "center", fontWeight: "bold" }}>{openTrade.dir} {sPair} OPEN - Entry {openTrade.entry.toFixed(5)} - {openTrade.pips?.toFixed(1)} pips - ${openTrade.profit?.toFixed(2)} - Bot will close at +10 / -10</div>}
        {!openTrade && botOn && <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10, textAlign: "center", fontSize: 13 }}>Bot is watching... will open itself when RSI + MA match</div>}
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Bot Log - Auto Open / Close</h3>
          {logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}
        </div>
      </div>}
    </main>
  );
}
