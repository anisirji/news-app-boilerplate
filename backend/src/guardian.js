// Thin wrapper around the Guardian Open Platform.
// Docs: https://open-platform.theguardian.com/documentation/

const BASE = "https://content.guardianapis.com";

// Fetch articles from Guardian. If `query` is empty we get the latest news;
// otherwise we search for that query. Returns an array of articles in a shape
// friendly for our frontend + for feeding to the LLM.
export async function fetchGuardian({ query = "", pageSize = 12 } = {}) {
  const apiKey = process.env.GUARDIAN_API_KEY;
  if (!apiKey) throw new Error("GUARDIAN_API_KEY not set on server");

  const params = new URLSearchParams({
    "api-key": apiKey,
    "page-size": String(pageSize),
    "show-fields": "trailText,thumbnail",
    "order-by": query ? "relevance" : "newest",
  });
  if (query) params.set("q", query);

  const res = await fetch(`${BASE}/search?${params.toString()}`);
  if (!res.ok) throw new Error(`Guardian API error: ${res.status}`);
  const data = await res.json();

  return (data.response?.results || []).map((r) => ({
    id: r.id,
    title: r.webTitle,
    summary: stripHtml(r.fields?.trailText || ""),
    category: r.sectionName,
    publishedAt: r.webPublicationDate?.slice(0, 10),
    url: r.webUrl,
    thumbnail: r.fields?.thumbnail || null,
  }));
}

function stripHtml(s) {
  return s.replace(/<[^>]*>/g, "").trim();
}
