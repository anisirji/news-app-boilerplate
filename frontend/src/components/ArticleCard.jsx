// Reusable card for rendering a single article. Used by both the news feed
// and the smart-search results page.

export default function ArticleCard({ article: a }) {
  return (
    <li
      style={{
        background: "#fff",
        padding: 16,
        borderRadius: 8,
        marginBottom: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        display: "flex",
        gap: 16,
      }}
    >
      {a.thumbnail && (
        <img
          src={a.thumbnail}
          alt=""
          style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 6, flexShrink: 0 }}
        />
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: "#888", textTransform: "uppercase" }}>
          {a.category} · {a.publishedAt}
        </div>
        <a
          href={a.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#111", textDecoration: "none" }}
        >
          <div style={{ fontWeight: 600, fontSize: 18, margin: "4px 0" }}>{a.title}</div>
        </a>
        {a.summary && <div style={{ color: "#444" }}>{a.summary}</div>}
      </div>
    </li>
  );
}
