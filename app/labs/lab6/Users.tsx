"use client";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "@/app/(kambaz)/account/client";
import type { User } from "@/app/(kambaz)/account/users/page";

export default function Lab6Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const fetchUsers = async () => setUsers(await client.findAllUsers());
  const filterUsersByRole = async (next: string) => {
    setRole(next);
    if (next) setUsers(await client.findUsersByRole(next));
    else await fetchUsers();
  };
  const filterUsersByName = async (next: string) => {
    setName(next);
    if (next) setUsers(await client.findUsersByPartialName(next));
    else await fetchUsers();
  };
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  const deleteUser = async (userId: string) => {
    await client.deleteUser(userId);
    setUsers(users.filter((u) => u._id !== userId));
  };
  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-lab6-fetch-users"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={() => void fetchUsers()}
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-add-people"
          className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          onClick={() => void createUser()}
        >
          + Users
        </button>
        <input
          className="wd-filter-by-name rounded border border-neutral-300 px-2 py-1"
          placeholder="Search people"
          value={name}
          onChange={(e) => void filterUsersByName(e.target.value)}
        />
        <select
          className="wd-select-role rounded border border-neutral-300 px-2 py-1"
          value={role}
          onChange={(e) => void filterUsersByRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <table className="w-full max-w-2xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
            <th className="p-2" />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="p-2">
                {user.firstName} {user.lastName}
              </td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
              <td className="p-2">
                <FaTrash
                  className="cursor-pointer text-red-600"
                  onClick={() => void deleteUser(user._id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr />
    </div>
  );
}
