"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Protected } from "@/components/protected";
import { useAuth } from "@/context/auth-context";
import { getAdminCount, seedSampleEvents, setUserRole } from "@/lib/firestore";

export default function CmsSetupPage() {
  const { profile, refreshProfile } = useAuth();
  const [adminCount, setAdminCount] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminCount().then(setAdminCount).catch(() => setAdminCount(null));
  }, []);

  async function becomeAdmin() {
    if (!profile) return;
    setError("");
    try {
      await setUserRole(profile.id, "admin", {
        email: profile.email,
        displayName: profile.displayName
      });
      await refreshProfile();
      setMessage("Your account is now an admin.");
      setAdminCount(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not promote account.");
    }
  }

  async function seed() {
    setError("");
    try {
      const result = await seedSampleEvents();
      setMessage(
        result.created
          ? `Created ${result.created} sample events and demo payment settings.`
          : `Sample seed skipped because ${result.skipped} event(s) already exist.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not seed sample events.");
    }
  }

  return (
    <Protected>
      <section className="section narrow">
        <p className="eyebrow">CMS setup</p>
        <h1>First admin setup</h1>
        <p className="lead">
          Use this page after signing in to prepare the demo account, sample events, and CMS access.
        </p>
        <div className="panel">
          <p>
            Signed in as: <strong>{profile?.email}</strong>
          </p>
          <p>Admin check: {adminCount === null ? "Not available yet" : `${adminCount} admin account(s) found`}</p>
          <div className="actions">
            <button className="button" onClick={becomeAdmin}>
              Make my account admin
            </button>
            <button className="button-secondary" onClick={seed}>
              Add sample events
            </button>
            <Link className="button-secondary" href="/cms">
              Open CMS
            </Link>
          </div>
          {message && <p className="notice">{message}</p>}
          {error && <p className="error">{error}</p>}
          <p className="muted">
            For prototype testing this page can promote your signed-in account. Before production, lock
            admin creation through Firebase rules or a private server action.
          </p>
        </div>
      </section>
    </Protected>
  );
}
