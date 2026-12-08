"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";

// Pages that don't depend on who is signed in. They render right away instead
// of waiting for the profile request, which can take up to a minute while the
// free Render server wakes up.
const PUBLIC_PAGES = ["/account/signin", "/account/signup", "/team"];

export default function Session({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(true);
  const { setCurrentUser } = useAccountContext();
  const pathname = usePathname() ?? "";
  const isPublic = PUBLIC_PAGES.some((p) => pathname.startsWith(p));
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const currentUser = await client.profile();
        setCurrentUser(currentUser);
      } catch {
        // not signed in: currentUser is already null. Don't clear it here, or
        // a slow reply (server waking up) could sign out someone who signed in
        // on the sign-in page meanwhile.
      } finally {
        setPending(false);
      }
    };
    fetchProfile();
  }, [setCurrentUser]);
  if (pending && !isPublic) {
    return null;
  }
  return children;
}
