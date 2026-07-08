"use client";

import Link from "next/link";
import { CalendarDays, LayoutDashboard, LogOut, QrCode, ShieldCheck, Flame } from "lucide-react";
import { useAuth } from "@/context/auth-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { loading, profile, profileError, logout } = useAuth();

  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Flame size={18} />
          </span>
          <span>Booking</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/events">
            <CalendarDays size={16} /> Events
          </Link>
          <Link href="/dashboard">
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          {(profile?.role === "admin" || profile?.role === "scanner") && (
            <Link href="/scanner">
              <QrCode size={16} /> Scanner
            </Link>
          )}
          {profile?.role === "admin" && (
            <Link href="/cms">
              <ShieldCheck size={16} /> CMS
            </Link>
          )}
        </nav>
        <div className="header-actions">
          {profile ? (
            <button className="icon-button" onClick={logout} title="Sign out">
              <LogOut size={16} />
            </button>
          ) : (
            <Link className="button button-small" href="/auth">
              Sign in
            </Link>
          )}
        </div>
      </header>
      {profileError && (
        <div className="auth-warning">
          {profileError}
        </div>
      )}
      {loading && (
        <div className="auth-loading">
          Loading account...
        </div>
      )}
      <main>{children}</main>
    </>
  );
}
