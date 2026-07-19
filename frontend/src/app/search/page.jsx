"use client";

import { useState } from "react";
import { api, getToken, clearToken } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const data = await api("/api/search", { method: "POST", body: { query } });
      setResult(data);
    } catch (err) {
      setError(err.message);
      if (err.message.includes("token") || err.message.includes("Authorization")) {
        clearToken();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Smart search</h1>
      <p style={{ color: "#666" }}>
        Ask in plain English — the LLM will pick the most relevant articles.
      </p>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          type="text"
          placeholder='e.g. "anything about AI hardware"'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          required
          style={{ flex: 1, padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "10px 16px",
            background: "#111",
            color: "#fff",
            border: 0,
            borderRadius: 6,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {result && (
        <div>
          <p style={{ fontStyle: "italic", color: "#555" }}>{result.explanation}</p>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {result.matches.map((a) => (
              <li
                key={a.id}
                style={{
                  background: "#fff",
                  padding: 16,
                  borderRadius: 8,
                  marginBottom: 12,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                <div style={{ fontSize: 12, color: "#888", textTransform: "uppercase" }}>
                  {a.category} · {a.publishedAt}
                </div>
                <div style={{ fontWeight: 600, fontSize: 18, margin: "4px 0" }}>{a.title}</div>
                <div style={{ color: "#444" }}>{a.summary}</div>
              </li>
            ))}
            {result.matches.length === 0 && <li>No matches.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
