"use client";
import { useState, useRef } from "react";
export default function Home() {
  const [tab, setTab] = useState("videos");
  const [playing, setPlaying] = useState<any>(null);
  const [liked, setLiked] = useState<any>({});
  const [posts, setPosts] = useState([
    { id: 1, user: "Kirimi FX", time: "2h", text: "New GTA San Kirimi is out! 🔥 Who has played?", likes: 128, comments: [{ u: "Brian", t: "Bro this is fire!" }, { u: "Achieng", t: "Send link" }] },
    { id: 2, user: "DJ Kisumu", time: "5h", text: "New Amapiano drop in Kisumu 🎵", likes: 89, comments: [] },
  ]);
  const [newPost, setNewPost] = useState("");
  const [commentText, setCommentText] = useState("");
  const [chats, setChats] = useState<any>({ "Brian": [{ from: "Brian", text: "Yo, uko wapi?" }, { from: "me", text: "Kisumu, you?" }], "Achieng": [{ from: "Achieng", text: "Saw your game!" }] }));
  const [activeChat, setActiveChat] = useState("Brian");
  const [msgText, setMsgText] = useState("");
  const [search, setSearch] = useState("");
  const videos = [
    { id: 1, title: "Kisumu City Drive - GTA San Kirimi Gameplay", channel: "Kirimi FX", views: "12K", time: "10:24", emoji: "🏙️", color: "#e11d48" },
    { id: 2, title: "Best Amapiano Mix 2026 - DJ Kisumu", channel: "DJ Kisumu", views: "45K", time: "1:02:10", emoji: "🎵", color: "#a855f7" },
    { id: 3, title: "How I Made Money With Forex in Kenya", channel: "Kirimi FX", views: "8K", time: "15:30", emoji: "💰", color: "#22c55e" },
    { id: 4, title: "Gor Mahia vs AFC Leopards Highlights", channel: "KPL TV", views: "100K", time: "08:12", emoji: "⚽", color: "#2563eb" },
    { id: 5, title: "Funny Kisumu Street Interviews", channel: "Kisumu Vibes", views: "33K", time: "12:45", emoji: "😂", color: "#f97316" },
  ];
  const songs = [
    { id: 1, title: "Kisumu Nights", artist: "DJ Kisumu", dur: "3:24", emoji: "🌙", color: "#a855f7" },
    { id: 2, title: "Money Moves", artist: "Kirimi FX", dur: "2:58", emoji: "💸", color: "#22c55e" },
    { id: 3, title: "Amapiano Vibes", artist: "Achieng", dur: "4:10", emoji: "🎹", color: "#eab308" },
    { id: 4, title: "GTA Anthem", artist: "San Kirimi", dur: "3:05", emoji: "🏙️", color: "#e11d48" },
    { id: 5, title: "Lake Victoria Love", artist: "Brian Otieno", dur: "3:45", emoji: "❤️", color: "#ec4899" },
  ];
  const addPost = () => { if (!newPost.trim()) return; setPosts([{ id: Date.now(), user: "You (Kirimi)", time: "Now", text: newPost, likes: 0, comments: [] }, ...posts]); setNewPost(""); };
  const addComment = (id: number) => { if (!commentText.trim()) return; setPosts(posts.map(p => p.id === id ? { ...p, comments: [...p.comments, { u: "You", t: commentText }] } : p)); setCommentText(""); };
  const sendMsg = () => { if (!msgText.trim()) return; setChats({ ...chats, [activeChat]: [...(chats[activeChat] || []), { from: "me", text: msgText }] }); setMsgText(""); setTimeout(() => { setChats((prev: any) => ({ ...prev, [activeChat]: [...prev[activeChat], { from: activeChat, text: "Sawa bro 👍" }] })); }, 1000); };
  const tabBtn = (v: string, label: string) => ({ flex: 1, padding: 12, borderRadius: 10, border: "none", background: tab === v ? "#e11d48" : "#222", color: "white", fontWeight: "bold" as any, fontSize: 13 });
  const filteredVideos = videos.filter(v => v.title.toLowerCase().includes(search.toLowerCase()));
  const filteredSongs = songs.filter(s => (s.title + s.artist).toLowerCase().includes(search.toLowerCase()));
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", background: "#0f0f0f", minHeight: "100vh", color: "white", fontFamily: "sans-serif", paddingBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 12px 8px" }}>
        <div style={{ width: 36, height: 36, background: "#e11d48", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>K</div>
        <h1 style={{ fontSize: 20, margin: 0 }}>Kirimi App</h1>
        <span style={{ marginLeft: "auto", fontSize: 20 }}>🔔</span><span style={{ fontSize: 20 }}>👤</span>
      </div>
      <div style={{ padding: "0 12px" }}><input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search videos, music, people..." style={{ width: "100%", padding: 12, borderRadius: 20, border: "none", background: "#222", color: "white", outline: "none", boxSizing: "border-box" }} /></div>
      <div style={{ display: "flex", gap: 6, padding: 12 }}>
        <button onClick={() => setTab("videos")} style={tabBtn("videos", "Videos")}>📺 Videos</button>
        <button onClick={() => setTab("feed")} style={tabBtn("feed", "Feed")}>👥 Feed</button>
        <button onClick={() => setTab("music")} style={tabBtn("music", "Music")}>🎵 Music</button>
        <button onClick={() => setTab("messages")} style={tabBtn("messages", "Messages")}>💬 Chat</button>
      </div>
      {tab === "videos" && <div style={{ padding: "0 12px" }}>
        {playing && <div style={{ background: "#222", borderRadius: 12, padding: 12, marginBottom: 12 }}><div style={{ background: playing.color, height: 160, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>{playing.emoji}</div><h3 style={{ margin: "10px 0 4px" }}>{playing.title}</h3><p style={{ color: "#aaa", margin: 0, fontSize: 13 }}>{playing.channel} • {playing.views} views</p><div style={{ display: "flex", gap: 8, marginTop: 10 }}><button onClick={() => setLiked({ ...liked, [playing.id]: !liked[playing.id] })} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: liked[playing.id] ? "#e11d48" : "#333", color: "white", fontWeight: "bold" }}>{liked[playing.id] ? "❤️ Liked" : "🤍 Like"}</button><button style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#333", color: "white", fontWeight: "bold" }}>↗️ Share</button><button onClick={() => setPlaying(null)} style={{ padding: 10, borderRadius: 8, border: "none", background: "#333", color: "white" }}>✖️</button></div></div>}
        <h3 style={{ margin: "4px 0 10px" }}>🔥 Trending in Kisumu</h3>
        {filteredVideos.map(v => <div key={v.id} onClick={() => setPlaying(v)} style={{ marginBottom: 14, cursor: "pointer" }}><div style={{ background: v.color, height: 130, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60, position: "relative" }}>{v.emoji}<span style={{ position: "absolute", bottom: 8, right: 8, background: "black", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>{v.time}</span></div><p style={{ fontWeight: "bold", margin: "8px 0 2px" }}>{v.title}</p><p style={{ color: "#aaa", margin: 0, fontSize: 13 }}>{v.channel} • {v.views} views</p></div>)}
      </div>}
      {tab === "feed" && <div style={{ padding: "0 12px" }}>
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 12, marginBottom: 12 }}><input value={newPost} onChange={e => setNewPost(e.target.value)} placeholder="What's on your mind, Kirimi?" style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" }} /><button onClick={addPost} style={{ width: "100%", marginTop: 8, padding: 11, background: "#2563eb", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Post 📝</button></div>
        {posts.map(p => <div key={p.id} style={{ background: "#1a1a1a", borderRadius: 12, padding: 12, marginBottom: 12 }}><p style={{ fontWeight: "bold", margin: 0 }}>{p.user} <span style={{ color: "#aaa", fontWeight: "normal", fontSize: 12 }}>• {p.time}</span></p><p style={{ margin: "8px 0" }}>{p.text}</p><div style={{ display: "flex", gap: 8 }}><button onClick={() => setLiked({ ...liked, ["p" + p.id]: !liked["p" + p.id] })} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#222", color: "white" }}>{liked["p" + p.id] ? "❤️" : "🤍"} {p.likes + (liked["p" + p.id] ? 1 : 0)}</button><button style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#222", color: "white" }}>💬 {p.comments.length}</button><button style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#222", color: "white" }}>↗️ Share</button></div><div style={{ marginTop: 10 }}>{p.comments.map((c: any, i: number) => <p key={i} style={{ fontSize: 13, margin: "4px 0", color: "#ddd" }}><b>{c.u}:</b> {c.t}</p>)}</div><div style={{ display: "flex", gap: 6, marginTop: 6 }}><input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write comment..." style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#222", color: "white" }} /><button onClick={() => addComment(p.id)} style={{ padding: "9px 14px", borderRadius: 8, border: "none", background: "#e11d48", color: "white", fontWeight: "bold" }}>Send</button></div></div>)}
      </div>}
      {tab === "music" && <div style={{ padding: "0 12px" }}>
        {playing && <div style={{ background: "linear-gradient(135deg,#a855f7,#e11d48)", borderRadius: 16, padding: 16, textAlign: "center" as any, marginBottom: 12 }}><div style={{ fontSize: 70 }}>{(songs.find(s => s.id === playing.id) || playing).emoji}</div><h3 style={{ margin: "6px 0 2px" }}>{playing.title || playing.title}</h3><p style={{ margin: 0, opacity: 0.9 }}>{playing.artist || playing.channel}</p><div style={{ background: "rgba(255,255,255,0.3)", height: 6, borderRadius: 3, margin: "14px 0" }}><div style={{ background: "white", width: "40%", height: 6, borderRadius: 3 }} /></div><div style={{ display: "flex", justifyContent: "center", gap: 14, fontSize: 26 }}><span>⏮️</span><span style={{ fontSize: 34 }}>⏸️</span><span>⏭️</span></div></div>}
        <h3 style={{ margin: "4px 0 10px" }}>🎵 Boomplay - Top in Kenya</h3>
        {filteredSongs.map(s => <div key={s.id} onClick={() => setPlaying(s)} style={{ display: "flex", alignItems: "center", gap: 12, background: "#1a1a1a", padding: 10, borderRadius: 12, marginBottom: 8, cursor: "pointer" }}><div style={{ width: 50, height: 50, background: s.color, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{s.emoji}</div><div style={{ flex: 1 }}><p style={{ margin: 0, fontWeight: "bold" }}>{s.title}</p><p style={{ margin: 0, color: "#aaa", fontSize: 13 }}>{s.artist}</p></div><span style={{ color: "#aaa", fontSize: 13 }}>{s.dur}</span><span style={{ fontSize: 22 }}>▶️</span></div>)}
        <button style={{ width: "100%", padding: 12, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold", marginTop: 6 }}>➕ Create Playlist</button>
      </div>}
      {tab === "messages" && <div style={{ padding: "0 12px" }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>{Object.keys(chats).map(name => <button key={name} onClick={() => setActiveChat(name)} style={{ padding: "10px 16px", borderRadius: 20, border: "none", background: activeChat === name ? "#e11d48" : "#222", color: "white", fontWeight: "bold" }}>{name}</button>)}</div>
        <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 12, minHeight: 280 }}>
          <p style={{ fontWeight: "bold", margin: "0 0 10px" }}>💬 {activeChat} <span style={{ color: "#22c55e", fontSize: 12 }}>● Online</span></p>
          {(chats[activeChat] || []).map((m: any, i: number) => <div key={i} style={{ textAlign: m.from === "me" ? "right" as any : "left" as any, margin: "6px 0" }}><span style={{ display: "inline-block", background: m.from === "me" ? "#2563eb" : "#333", padding: "9px 12px", borderRadius: 14, maxWidth: "80%", fontSize: 14 }}>{m.text}</span></div>)}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 10 }}><input value={msgText} onChange={e => setMsgText(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendMsg(); }} placeholder="Type message..." style={{ flex: 1, padding: 12, borderRadius: 20, border: "none", background: "#222", color: "white" }} /><button onClick={sendMsg} style={{ padding: "12px 18px", borderRadius: "50%", border: "none", background: "#e11d48", color: "white", fontSize: 18 }}>➤</button></div>
      </div>}
      <p style={{ textAlign: "center", color: "#666", fontSize: 12, marginTop: 16 }}>Kirimi App • Videos + Feed + Music + Chat • Made in Kisumu 🇰🇪</p>
    </main>
  );
}
