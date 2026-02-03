import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

const SAVAGE_AFTER = 5;

function App() {
  const [name, setName] = useState("");
  const [roast, setRoast] = useState("");
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [mode, setMode] = useState("SOFT");
  const [lbFilter, setLbFilter] = useState("ALL");

  const gradients = [
    "linear-gradient(135deg, #ff416c, #ff4b2b)",
    "linear-gradient(135deg, #1d2671, #c33764)",
    "linear-gradient(135deg, #8360c3, #2ebf91)",
    "linear-gradient(135deg, #00c6ff, #0072ff)"
  ];
  const [bg, setBg] = useState(gradients[0]);

  const [reactions, setReactions] = useState({
    "😂": 0,
    "💀": 0,
    "🔥": 0,
    "🤯": 0
  });

  const inputRef = useRef(null);

  /* ======================
     INITIAL LOAD
     ====================== */
  useEffect(() => {
    inputRef.current.focus();
    fetchHistory();
    fetchLeaderboard();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/history");
      setHistory(res.data);
    } catch {}
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/leaderboard");
      setLeaderboard(res.data);
    } catch {}
  };

  /* ======================
     AUTO-SAVAGE LOGIC ✅
     ====================== */
  const myHistory = history.filter(
    (h) => h.name.toLowerCase() === name.toLowerCase()
  );

  useEffect(() => {
    if (myHistory.length >= SAVAGE_AFTER && mode !== "SAVAGE") {
      setMode("SAVAGE");
    }
  }, [myHistory.length, mode]);

  /* ======================
     ROAST ACTION
     ====================== */
  const roastMe = async () => {
    if (!name.trim()) {
      setRoast("Enter your name first 😤");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:8080/api/roast?name=${name}&type=${mode}`
      );

      setRoast(res.data.roast);

      setReactions({
        "😂": 0,
        "💀": 0,
        "🔥": 0,
        "🤯": 0
      });

      setBg(gradients[Math.floor(Math.random() * gradients.length)]);

      fetchHistory();
      fetchLeaderboard();
    } catch {
      setRoast("Backend is shy today 😶");
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     STATS
     ====================== */
  const softCount = myHistory.filter((h) => h.type === "SOFT").length;
  const savageCount = myHistory.filter((h) => h.type === "SAVAGE").length;

  const myRank =
    leaderboard.findIndex(
      (l) => l.name.toLowerCase() === name.toLowerCase()
    ) + 1;

  /* ======================
     LEADERBOARD FILTER
     ====================== */
  const filteredLeaderboard =
    lbFilter === "ALL"
      ? leaderboard
      : leaderboard.filter((l) =>
          history.some(
            (h) => h.name === l.name && h.type === "SAVAGE"
          )
        );

  const copyRoast = () => {
    navigator.clipboard.writeText(roast);
    alert("Roast copied 😈");
  };

  return (
    <div className="container" style={{ background: bg }}>
      <h1>🔥 Roast Me 🔥</h1>

      {/* HERO */}
      <div className="hero">
        <input
          ref={inputRef}
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && roastMe()}
        />

        <div className="mode-toggle">
          <button
            className={mode === "SOFT" ? "active" : ""}
            onClick={() => setMode("SOFT")}
            disabled={myHistory.length >= SAVAGE_AFTER}
          >
            😇 Soft
          </button>
          <button
            className={mode === "SAVAGE" ? "active" : ""}
            onClick={() => setMode("SAVAGE")}
          >
            😈 Savage
          </button>
        </div>

        <button onClick={roastMe} disabled={loading}>
          {loading ? "Roasting..." : "Roast Me"}
        </button>

        {myHistory.length === SAVAGE_AFTER && (
          <div className="mode-note">😈 Savage mode unlocked</div>
        )}
      </div>

      {/* ROAST */}
      {roast && (
        <div className="roast-card">
          {roast}

          <div className="roast-actions">
            <button onClick={copyRoast}>📋 Copy</button>
          </div>

          <div className="reactions">
            {Object.entries(reactions).map(([emoji, count]) => (
              <button
                key={emoji}
                onClick={() =>
                  setReactions({
                    ...reactions,
                    [emoji]: count + 1
                  })
                }
              >
                {emoji} {count}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STATS */}
      {name && (
        <div className="stats-card">
          <h3>📊 Your Stats</h3>
          <p>Total roasts: {myHistory.length}</p>
          <p>😇 Soft: {softCount}</p>
          <p>😈 Savage: {savageCount}</p>
          <p>Rank: {myRank > 0 ? `#${myRank}` : "Not ranked"}</p>
        </div>
      )}

      {/* HISTORY */}
      <div className="history">
        <h3>📜 Last Roasts</h3>
        {history.slice(0, 5).map((h) => (
          <div key={h.id} className="history-item">
            <b>{h.name}</b> ({h.type})<br />
            {h.roast}
          </div>
        ))}
      </div>

      {/* LEFT LEADERBOARD */}
      <div className="leaderboard-left">
        <h3>🏆 Leaderboard</h3>

        <div className="lb-filter">
          <button
            className={lbFilter === "ALL" ? "active" : ""}
            onClick={() => setLbFilter("ALL")}
          >
            All
          </button>
          <button
            className={lbFilter === "SAVAGE" ? "active" : ""}
            onClick={() => setLbFilter("SAVAGE")}
          >
            Savage 😈
          </button>
        </div>

        {filteredLeaderboard.length === 0 ? (
          <div className="leaderboard-empty">No data yet</div>
        ) : (
          filteredLeaderboard.map((l, i) => (
            <div
              key={i}
              className={`leaderboard-item ${
                i === 0 ? "top-one" : ""
              } ${
                l.name.toLowerCase() === name.toLowerCase()
                  ? "current-user"
                  : ""
              }`}
            >
              <span>#{i + 1}</span>
              <span>{l.name}</span>
              <span>{l.count} 🔥</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
