"use client";
import React from "react";

export default function Home() {
  return (
    <main style={{background:"#111",color:"#fff",minHeight:"100vh",padding:"16px",fontFamily:"Arial"}}>
      <h1 style={{fontSize:"22px",textAlign:"center"}}>KIRIMI CAR - TRADING</h1>

      {/* MT5 BUTTON - NEW */}
      <a href="/mt5.html" style={{display:"block",background:"#2962ff",color:"#fff",textAlign:"center",padding:"16px",borderRadius:"10px",fontWeight:"bold",textDecoration:"none",margin:"16px 0",fontSize:"16px"}}>
        📈 REAL MT5 TERMINAL - Login Headway →
      </a>

      {/* TRADINGVIEW */}
      <a href="https://www.tradingview.com/chart/" target="_blank" style={{display:"block",background:"#1e222d",color:"#fff",textAlign:"center",padding:"14px",borderRadius:"10px",textDecoration:"none",margin:"10px 0",border:"1px solid #333"}}>
        📊 TradingView Chart
      </a>

      {/* AUTO SCALPER */}
      <a href="/auto-scalper" style={{display:"block",background:"#ff9800",color:"#000",textAlign:"center",padding:"14px",borderRadius:"10px",fontWeight:"bold",textDecoration:"none",margin:"10px 0"}}>
        🤖 Auto Scalper
      </a>

      <p style={{textAlign:"center",fontSize:"13px",color:"#aaa",marginTop:"20px"}}>
        Tap REAL MT5 TERMINAL to login with 6709314 / Headway-Demo
      </p>

      {/* Keep your old TradingView iframe below if you had it */}
      <div style={{marginTop:"20px",background:"#000",borderRadius:"10px",overflow:"hidden"}}>
        <iframe src="https://www.tradingview.com/chart/?symbol=OANDA:XAUUSD" style={{width:"100%",height:"500px",border:0}} allowFullScreen></iframe>
      </div>
    </main>
  );
}
