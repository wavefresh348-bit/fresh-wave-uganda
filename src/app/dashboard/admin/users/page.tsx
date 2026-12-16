"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isSuspended: boolean;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    const res = await fetch("/api/users/manage");
    return res.ok ? ((await res.json()) as User[]) : null;
  };

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      const fetchedUsers = await fetchUsers();
      if (cancelled) return;
      if (fetchedUsers) setUsers(fetchedUsers);
      setLoading(false);
    };

    void loadUsers();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSuspend = async (userId: string, currentStatus: boolean) => {
    const action = currentStatus ? "UNSUSPEND" : "SUSPEND";
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    const res = await fetch("/api/users/manage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isSuspended: !currentStatus }),
    });

    if (res.ok) {
      const fetchedUsers = await fetchUsers();
      if (fetchedUsers) setUsers(fetchedUsers);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-600">Loading users...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <Link href="/dashboard/admin" className="text-green-700 font-medium hover:underline">
          ← Back to Orders
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm border-b">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{user.name}</td>
                <td className="p-4 text-gray-600 text-sm">
                  {user.email} <br /> {user.phone || "No phone"}
                </td>
                <td className="p-4">
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-bold">
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  {user.isSuspended ? (
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">Suspended</span>
                  ) : (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">Active</span>
                  )}
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => toggleSuspend(user.id, user.isSuspended)}
                    className={`px-4 py-2 rounded text-sm font-medium transition ${
                      user.isSuspended
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-red-600 text-white hover:bg-red-700"
                    }`}
                  >
                    {user.isSuspended ? "Unblock" : "Suspend"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}