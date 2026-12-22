"use client";
import { useEffect, useState, ReactNode } from "react";
import { userSessionCheck } from "../checks/userSessionCheck";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "../../ui/button";
import AccountNotFoundCard from "../ui/cards/accountNotFoundCard";
import AccountNotAllowedCard from "../ui/cards/accountNotAllowedCard";

export default function UserType({ children }: { children: ReactNode }) {
  const [userType, setUserType] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [session, setSession] = useState<boolean>(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const dataSession = await userSessionCheck();

        // Set states with bool
        setUserType(Boolean(dataSession.user?.admin));
        setSession(Boolean(dataSession.authenticated));
      } catch (error) {
        console.error("Session error:", error);
        toast.error("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, []);

  // If an usertype is null do not return the page
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="mr-2 z-10">Loading usertype...</h1>
        <div className="h-12 w-12 animate-spin rounded-full border-[5px] border-solid border-gray-300 border-t-amber-400" />
      </div>
    );

  // If no session is found return AccountNotFoundCard
  if (!session) {
    return <AccountNotFoundCard />;
  }

  // If usertype is false to admin return AccountNotAllowedCard
  if (!userType) return <AccountNotAllowedCard />;

  // if usertype is true return childeren
  return <>{children}</>;
}
