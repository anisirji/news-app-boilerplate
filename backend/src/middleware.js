// All middleware for the app lives here.

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// Requires a valid `Authorization: Bearer <token>` header.
// If valid, attaches the decoded payload to req.user and calls next().
// If not, responds with 401.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "missing or malformed Authorization header" });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "invalid or expired token" });
  }
}

// Catches any thrown error inside a route and returns a JSON 500 response.
export function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: err.message || "internal server error" });
}
