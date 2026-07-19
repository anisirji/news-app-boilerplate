import Link from "next/link";

export const metadata = { title: "News App" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#f7f7f8" }}>
        <nav
          style={{
            display: "flex",
            gap: 16,
            padding: "12px 24px",
            background: "#111",
            color: "#fff",
          }}
        >
          <Link href="/" style={{ color: "#fff", textDecoration: "none", fontWeight: 600 }}>
            News
          </Link>
          <Link href="/search" style={{ color: "#fff", textDecoration: "none" }}>
            Smart Search
          </Link>
          <Link href="/profile" style={{ color: "#fff", textDecoration: "none" }}>
            Profile
          </Link>
          <span style={{ flex: 1 }} />
          <Link href="/login" style={{ color: "#fff", textDecoration: "none" }}>
            Login
          </Link>
          <Link href="/signup" style={{ color: "#fff", textDecoration: "none" }}>
            Sign up
          </Link>
        </nav>
        <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>{children}</main>
      </body>
    </html>
  );
}
