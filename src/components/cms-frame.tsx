"use client";

import Link from "next/link";
import { Protected } from "@/components/protected";

export function CmsFrame({ children }: { children: React.ReactNode }) {
  return (
    <Protected roles={["admin"]}>
      <section className="section">
        <div className="cms-layout">
          <aside className="cms-nav">
            <Link href="/cms">Overview</Link>
            <Link href="/cms/events">Events</Link>
            <Link href="/cms/bookings">Bookings</Link>
            <Link href="/cms/payments">Payments</Link>
            <Link href="/cms/design">Design</Link>
            <Link href="/cms/users">Users</Link>
          </aside>
          <div>{children}</div>
        </div>
      </section>
    </Protected>
  );
}
