"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import type { UserRole } from "@/lib/types";

export function Protected({
  roles,
  children
}: {
  roles?: UserRole[];
  children: React.ReactNode;
}) {
  const { loading, profile } = useAuth();

  if (loading) return <section className="section">Loading account...</section>;

  if (!profile) {
    return (
      <section className="section narrow">
        <h1>Sign in required</h1>
        <p className="muted">Please sign in before continuing.</p>
        <Link className="button" href="/auth">
          Go to sign in
        </Link>
      </section>
    );
  }

  if (roles && !roles.includes(profile.role)) {
    return (
      <section className="section narrow">
        <h1>Access limited</h1>
        <p className="muted">Your account does not have permission to view this page.</p>
      </section>
    );
  }

  return <>{children}</>;
}
