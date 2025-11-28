import { useState, useEffect } from "react";
import "./App.css";

const BACKEND = "http://localhost:3000";

function App() {
  const [token, setToken] = useState<string | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [noteText, setNoteText] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  const [summary, setSummary] = useState("");
  const [risk, setRisk] = useState("");
  const [recommendation, setRecommendation] = useState("");


  // ---------------- LOGIN FUNCTION -----------------
  const login = async () => {
    const response = await fetch(`${BACKEND}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      const data = await response.json();
      setToken(data.token);
    } else {
      alert("Invalid login. Try: reviewer / legal123");
    }
  };


  // ---------------- LOAD NOTES ----------------------

  const loadNotes = async () => {
    const response = await fetch(`${BACKEND}/notes`, {
      method: "GET",
      headers: { Authorization: token ?? "" },
    });
    const data = await response.json();
    setNotes(data);
  };

  useEffect(() => {
    if (token) loadNotes();
  }, [token]);



  // ---------------- SAVE NOTE -----------------------

  const saveNote = async () => {
    await fetch(`${BACKEND}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token ?? "",
      },
      body: JSON.stringify({ text: noteText }),
    });

    setNotes([...notes, noteText]);
    setNoteText("");
  };

  // ---------------- ANALYZE NOTE (AI) ----------------
  const analyze = async () => {
    const resp = await fetch(`${BACKEND}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: noteText }),
    });

    const data = await resp.json();
    setSummary(data.summary?.content ?? data.summary ?? "");
    setRisk(data.risk?.content ?? data.risk ?? "");
    setRecommendation(data.recommendation?.content ?? data.recommendation ?? "");
  };

  // ------------------- UI ---------------------------
  if (!token) {
    return (
      <div className="container">
        <h2>Compliance Reviewer Login</h2>

        <input
          className="input"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="button" onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Regulatory Compliance Notes</h2>

      <textarea
        className="textarea"
        placeholder="Write compliance observation..."
        value={noteText}
        onChange={(e) => setNoteText(e.target.value)}
      />

      <div style={{ display: "flex", gap: "10px" }}>
        <button className="button" onClick={saveNote}>Save Note</button>
        <button className="button" onClick={analyze}>Analyze Note</button>
      </div>

      {summary && (
        <div className="results">
          <h3>AI Analysis</h3>

          <div className="result-box">
            <strong>Summary:</strong>
            <p>{summary}</p>
          </div>

          <div className="result-box">
            <strong>Risk:</strong>
            <p>{risk}</p>
          </div>

          <div className="result-box">
            <strong>Recommendation:</strong>
            <p>{recommendation}</p>
          </div>
        </div>
      )}

      <h3>Saved Notes:</h3>
      <div className="notes-box">
        {notes.map((note, index) => (
          <p key={index} className="note-item">- {note}</p>
        ))}
      </div>
    </div>
  );
}

export default App;




function Stopwatch(){


  return (
    <>
    <div>


    <button>Start</button>
    <button>Stop</button>

    </div>
    
    </>
  )
}