"use client";

import { useState } from "react";
import { api, getToken, clearToken } from "@/lib/api";
import { useRouter } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";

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
        Ask in plain English — Guardian fetches candidates and Gemini picks the best matches.
      </p>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          type="text"
          placeholder='e.g. "anything about india"'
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
              <ArticleCard key={a.id} article={a} />
            ))}
            {result.matches.length === 0 && <li>No matches.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
