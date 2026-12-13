"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../../client";
import PeopleTable from "../Table";
import type { User } from "../../../../account/users/page";

export default function PeopleTablePage() {
  const params = useParams<{ cid: string }>();
  const cid = params.cid ?? "RS101";
  const [users, setUsers] = useState<User[]>([]);
  const fetchUsers = async () => {
    const enrolled = await client.findUsersForCourse(cid);
    setUsers(enrolled);
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reload when the course changes
    void fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cid]);
  return <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />;
}
