"use client";
import { useState } from "react";

const PAIRS = ["OANDA:EURUSD", "OANDA:GBPUSD", "OANDA:XAUUSD"];

export default function Home() {
  const [pair, setPair] = useState(PAIRS[0]);

  const chartUrl =
    "https://s.tradingview.com/widgetembed/?symbol=" +
    pair +
    "&interval=15&theme=dark&style=1&locale=en&hide_top_toolbar=false&hide_legend=false&save_image=false&calendar=false&hide_volume=false";

  return (
    <main
      style={{
        maxWidth: 500,
        margin: "0 auto",
        minHeight: "100vh",
        background: "#0a0f1e",
        color: "white",
        fontFamily: "sans-serif",
        padding: 8,
      }}
    >
      <div
        style={{
          background: "#78350f",
          padding: "10px",
          borderRadius: 10,
          fontSize: 13,
          textAlign: "center",
          fontWeight: "bold",
        }}
      >
        DEMO ONLY. No real trading. No signals. Not financial advice.
      </div>

      <h1 style={{ fontSize: 18, margin: "12px 4px" }}>Market Chart (Demo)</h1>

      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {PAIRS.map((p) => (
          <button
            key={p}
            onClick={() => setPair(p)}
            style={{
              padding: "6px 10px",
              borderRadius: 20,
              border: "none",
              background: pair === p ? "#2563eb" : "#1e293b",
              color: "white",
              fontWeight: "bold",
              fontSize: 11,
            }}
          >
            {p.split(":")[1]}
          </button>
        ))}
      </div>

      <div
        style={{
          background: "#000",
          borderRadius: 10,
          overflow: "hidden",
          border: "2px solid #334155",
        }}
      >
        <iframe
          key={pair}
          src={chartUrl}
          style={{ width: "100%", height: "70vh", border: "none" }}
        />
      </div>

      <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 12, lineHeight: 1.5 }}>
        This page only displays a price chart from TradingView. It does not
        generate trade ideas, place orders, or connect to any broker. Trading
        leveraged forex and gold can lose more than you invest.
      </p>
    </main>
  );
}
