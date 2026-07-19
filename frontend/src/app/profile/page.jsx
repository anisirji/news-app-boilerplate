"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    api("/api/me")
      .then((data) => setUser(data.user))
      .catch((err) => setError(err.message));
  }, [router]);

  function onLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <div>
      <h1>Profile</h1>
      <p style={{ color: "#666" }}>
        This page calls <code>GET /api/me</code>, an authenticated route. The backend verifies
        your JWT and looks up your record in Postgres.
      </p>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {user && (
        <div
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 8,
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            maxWidth: 420,
          }}
        >
          <div style={{ marginBottom: 8 }}>
            <strong>Email:</strong> {user.email}
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>User ID:</strong> <code>{user.id}</code>
          </div>
          <div style={{ marginBottom: 16 }}>
            <strong>Joined:</strong> {new Date(user.createdAt).toLocaleString()}
          </div>
          <button
            onClick={onLogout}
            style={{
              padding: "8px 14px",
              background: "#c00",
              color: "#fff",
              border: 0,
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
