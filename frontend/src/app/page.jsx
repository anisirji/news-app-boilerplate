"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function HomePage() {
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/articles")
      .then((data) => setArticles(data.articles))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h1>Latest news</h1>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {articles.map((a) => (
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
      </ul>
    </div>
  );
}
