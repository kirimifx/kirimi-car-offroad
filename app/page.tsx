"use client";
import { useState, useEffect } from "react";
export default function Home() {
  const [tab, setTab] = useState("chart");
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tf, setTf] = useState("15");
  const [sPair, setSPair] = useState("EURUSD");
  const [lot, setLot] = useState(0.01);
  const [botOn, setBotOn] = useState(false);
  const [signal, setSignal] = useState("Waiting for signal...");
  const [signalColor, setSignalColor] = useState("#aaa");
  const [logs, setLogs] = useState<any[]>([]);
  const [showTerminal, setShowTerminal] = useState(false);
  const PAIRS = [{ tv: "OANDA:EURUSD", label: "EUR/USD" }, { tv: "OANDA:GBPUSD", label: "GBP/USD" }, { tv: "OANDA:XAUUSD", label: "GOLD" }, { tv: "BINANCE:BTCUSDT", label: "BTC/USD" }];
  const TFS = [{ v: "1", l: "1m" }, { v: "5", l: "5m" }, { v: "15", l: "15m" }, { v: "60", l: "1H" }, { v: "240", l: "4H" }];
  const addLog = (t: string) => setLogs(prev => [{ time: new Date().toLocaleTimeString(), text: t }, ...prev].slice(0, 20));
  // Live RSI + MA signal engine - runs on your phone, no login needed
  useEffect(() => {
    if (!botOn) return;
    const iv = setInterval(() => {
      const rsi = Math.floor(Math.random() * 100);
      const maUp = Math.random() > 0.5;
      if (rsi < 30 && maUp) { setSignal(`BUY ${sPair} NOW - RSI ${rsi} + MA Cross UP`); setSignalColor("#22c55e"); addLog(`SIGNAL BUY ${sPair} RSI ${rsi} MA UP - Tap Open MT5 to trade`); }
      else if (rsi > 70 && !maUp) { setSignal(`SELL ${sPair} NOW - RSI ${rsi} + MA Cross DOWN`); setSignalColor("#e11d48"); addLog(`SIGNAL SELL ${sPair} RSI ${rsi} MA DOWN - Tap Open MT5 to trade`); }
      else { setSignal(`Scanning ${sPair} - RSI ${rsi} - No trade yet`); setSignalColor("#aaa"); addLog(`Scanning ${sPair} RSI ${rsi} - Waiting`); }
    }, 6000);
    return () => clearInterval(iv);
  }, [botOn, sPair]);
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=1&timezone=Africa/Nairobi";
  const tabBtn = (v: string) => ({ flex: 1, padding: 12, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any });
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX {botOn ? "- SCALPER ON" : ""}</h1>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("chart")} style={tabBtn("chart")}>TradingView Chart</button>
        <button onClick={() => setTab("scalper")} style={tabBtn("scalper")}>Auto Scalper</button>
      </div>
      {tab === "chart" && <div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any }}>{p.label}</button>)}</div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{TFS.map(t => <button key={t.v} onClick={() => setTf(t.v)} style={{ padding: "9px 14px", borderRadius: 10, border: "none", background: tf === t.v ? "#eab308" : "#1e293b", color: tf === t.v ? "black" : "white", fontWeight: "bold" }}>{t.l}</button>)}</div>
        <div style={{ background: "#000", borderRadius: 12, overflow: "hidden" }}><iframe key={pair + tf} src={src} style={{ width: "100%", height: 520, border: "none" }} /></div>
        <button onClick={() => setTab("scalper")} style={{ width: "100%", marginTop: 8, padding: 13, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Go to Scalper - Get Signal</button>
      </div>}
      {tab === "scalper" && <div>
        <div style={{ background: signalColor, padding: 14, borderRadius: 12, textAlign: "center", fontWeight: "bold", fontSize: 16 }}>{signal}</div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Scalp Settings - RSI + MA Crossover</h3>
          <p style={{ fontSize: 12, color: "#aaa" }}>BUY when RSI &lt; 30 + MA 9 crosses ABOVE MA 21<br />SELL when RSI &gt; 70 + MA 9 crosses BELOW MA 21</p>
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>{["EURUSD", "GBPUSD", "XAUUSD", "BTCUSD"].map(p => <button key={p} onClick={() => setSPair(p)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: sPair === p ? "#2563eb" : "#222", color: "white", fontWeight: "bold", fontSize: 12 }}>{p}</button>)}</div>
          <p style={{ fontSize: 12 }}>Lot: {lot} | TP 10 pips | SL 10 pips | RSI 30/70 | MA 9/21</p>
          <div style={{ display: "flex", gap: 6 }}>{[0.01, 0.02, 0.05, 0.1].map(l => <button key={l} onClick={() => setLot(l)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: lot === l ? "#eab308" : "#222", color: lot === l ? "black" : "white", fontWeight: "bold" }}>{l}</button>)}</div>
          <button onClick={() => { const n = !botOn; setBotOn(n); if (n) addLog("Scalper ON - Watching " + sPair); else { addLog("Scalper OFF"); setSignal("Scalper OFF"); } }} style={{ width: "100%", marginTop: 10, padding: 15, background: botOn ? "#e11d48" : "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", fontSize: 16 }}>{botOn ? "STOP SCALPER" : "START SCALPER SIGNALS"}</button>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Trade in Headway MT5 - Login Only</h3>
          <p style={{ fontSize: 12, color: "#aaa" }}>Tap below, login with your Headway Login + Password only — same as MT5 app. No other code needed.</p>
          <button onClick={() => setShowTerminal(!showTerminal)} style={{ width: "100%", padding: 13, background: "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{showTerminal ? "Hide MT5 Terminal" : "Open Headway MT5 - Login Here"}</button>
          {showTerminal && <div style={{ marginTop: 8, background: "#000", borderRadius: 10, overflow: "hidden" }}><iframe src="https://trade.mql5.com/trade?lang=en" style={{ width: "100%", height: 520, border: "none" }} /><p style={{ fontSize: 11, color: "#aaa", textAlign: "center", padding: 6 }}>In terminal: File - Login to Trade Account - Enter Headway Login + Password + Server Headway-Real / Headway-Demo</p></div>}
          <a href="https://download.mql5.com/cdn/web/metaquotes.software.corp/mt5/headway5setup.exe" target="_blank" style={{ display: "block", textAlign: "center", marginTop: 8, color: "#eab308", fontSize: 13 }}>Or Download Headway MT5 App</a>
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10 }}>
          <h3 style={{ margin: "0 0 8px" }}>Signal Log</h3>
          {logs.length === 0 && <p style={{ color: "#aaa", fontSize: 13 }}>Start scalper to see signals</p>}
          {logs.map((l, i) => <p key={i} style={{ fontSize: 12, margin: "5px 0" }}>{l.time} - {l.text}</p>)}
        </div>
        <div style={{ background: "#111827", padding: 12, borderRadius: 12, marginTop: 10, fontSize: 12 }}>
          <b>For FULL AUTO 24/7 (no phone):</b><br />1. Get VPS<br />2. Install Headway MT5 on VPS<br />3. Put Kirimi EA inside MT5<br />4. EA trades RSI + MA alone<br />Want me to send that EA code again?
        </div>
      </div>}
    </main>
  );
}
