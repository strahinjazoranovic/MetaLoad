"use client";
import { userSessionCheck } from "../../checks/userSessionCheck";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "../../../ui/button";

export default function LandingCard() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const dataSession = await userSessionCheck();

        // SetIsLoggedIn to an boolean from the dataSession
        setIsLoggedIn(Boolean(dataSession.authenticated));
      } catch (error) {
        console.error("Failed to check session:", error);
        setIsLoggedIn(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <div className="w-full relative h-screen">
      <div className="absolute inset-0 flex flex-col items-start justify-center text-left text-white px-4">
        <div className="w-full max-w-5xl mx-auto">
          <h1 className="text-6xl font-bold mb-2 md:text-7xl lg:text-9xl">
            Meta<span className="text-yellow-400">Load</span>
          </h1>

          <h1 className="text-left">
            Your place for building and sharing{" "}
            <span className="text-amber-400">loadouts</span>
          </h1>

          <div className="mt-2 flex flex-col sm:flex-row justify-start gap-2 md:gap-4">
            <Link href="/loadouts" className="w-full sm:w-auto">
              <Button variant="default" className="w-full sm:w-76">
                View Loadouts
              </Button>
            </Link>

            {isLoggedIn ? (
              <Link href="/create" className="w-full sm:w-auto">
                <Button variant="secondary" className="w-full sm:w-76">
                  Create Loadouts
                </Button>
              </Link>
            ) : (
              <Link href="/auth/login" className="w-full sm:w-auto">
                <Button variant="secondary" className="w-full sm:w-76">
                  Sign up or sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
