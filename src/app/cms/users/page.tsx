"use client";

import { useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { getUsers, setUserRole } from "@/lib/firestore";
import type { AppUser, UserRole } from "@/lib/types";

export default function CmsUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);

  async function load() {
    setUsers(await getUsers());
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(id: string, role: UserRole) {
    await setUserRole(id, role);
    await load();
  }

  return (
    <CmsFrame>
      <p className="eyebrow">Users</p>
      <h1>Roles and access</h1>
      <div className="table-list">
        {users.map((user) => (
          <div className="list-item" key={user.id}>
            <div>
              <h3>{user.displayName || user.email}</h3>
              <p className="muted">{user.email}</p>
            </div>
            <select value={user.role} onChange={(e) => changeRole(user.id, e.target.value as UserRole)}>
              <option value="attendee">Attendee</option>
              <option value="scanner">Scanner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        ))}
      </div>
    </CmsFrame>
  );
}
