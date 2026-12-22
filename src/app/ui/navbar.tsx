"use client";
import { useEffect, useState } from "react";
import { userSessionCheck } from "../components/checks/userSessionCheck";
import Link from "next/link";
import { toast } from "sonner";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const dataSession = await userSessionCheck();

        setIsLoggedIn(Boolean(dataSession.authenticated));
        setIsAdmin(dataSession.user?.admin ?? false);
        setUserId(dataSession.user?.id ?? null);
      } catch (error) {
        console.error("Failed to check session:", error);
        setIsLoggedIn(false);
      }
    };

    checkAuth();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });

    if (response.ok) {
      setIsLoggedIn(false);
      setIsProfileOpen(false);
      setIsMobileMenuOpen(false);
      toast.success("Logged out successfully");
      window.location.reload();
    } else {
      toast.error("Logout failed. Error code: " + response.status);
    }
  }

  const navbarLink =
    "rounded-xl px-4 py-2 text-sm font-medium text-white transition-all hover:-translate-y-px hover:bg-white/10";

  const navbarLinkMobile =
    "rounded-xl px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10";

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Skeleton navbar for when session is being fetched
  if (isLoggedIn === null) {
    return (
      <nav className="fixed top-0 z-50 w-full px-6 py-4">
        <div className="relative mx-auto flex max-w-5xl items-center justify-between">
          <Link
            href="/"
            className="text-4xl font-bold tracking-tight text-white"
          >
            Meta<span className="text-amber-400">Load</span>
          </Link>

          {/* Desktop skeleton */}
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/10 bg-black/60 p-1 backdrop-blur-2xl">
            <div className="h-9 w-20 animate-pulse rounded-xl bg-white/10" />
            <div className="h-9 w-20 animate-pulse rounded-xl bg-white/10" />
            <div className="h-9 w-20 animate-pulse rounded-xl bg-white/10" />
          </div>

          {/* Mobile skeleton */}
          <div className="flex sm:hidden flex-col items-center justify-center gap-1.5 rounded-lg p-2">
            <div className="h-0.5 w-6 animate-pulse rounded bg-white/30" />
            <div className="h-0.5 w-6 animate-pulse rounded bg-white/30" />
            <div className="h-0.5 w-6 animate-pulse rounded bg-white/30" />
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 z-50 w-full px-6 py-4">
      <div className="relative mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="text-4xl font-bold tracking-tight text-white transition-opacity hover:opacity-80"
        >
          Meta<span className="text-amber-400">Load</span>
        </Link>

        {isLoggedIn !== null && (
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/10 bg-black/60 backdrop-blur-2xl p-1">
            <Link href="/loadouts" className={navbarLink}>
              Loadouts
            </Link>

            <Link href="/create" className={navbarLink}>
              Create
            </Link>

            {!isLoggedIn ? (
              <Link href="/auth/login" className={navbarLink}>
                Login
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-all hover:-translate-y-px hover:bg-white/10 hover:cursor-pointer"
                >
                  Account
                  <span
                    className={`text-xs transition-transform ${
                      isProfileOpen ? "rotate-180" : ""
                    }`}
                  >
                    ▼
                  </span>
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 top-full mt-3 w-44 overflow-hidden rounded-lg border border-white/10 bg-black p-2 shadow-2xl">
                    {isAdmin && (
                      <Link
                        href="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="block rounded-lg p-2 text-sm text-white transition-colors hover:bg-white/10"
                      >
                        Admin dashboard
                      </Link>
                    )}

                    {userId && (
                      <Link
                        href={`/profile/${userId}`}
                        onClick={() => setIsProfileOpen(false)}
                        className="block rounded-lg p-2 text-sm text-white transition-colors hover:bg-white/10"
                      >
                        Profile
                      </Link>
                    )}

                    <form onSubmit={handleSubmit}>
                      <button
                        type="submit"
                        className="block w-full rounded-lg p-2 text-left text-sm text-red-400 transition-colors hover:bg-red-400/10 hover:cursor-pointer"
                      >
                        Logout
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          className="flex sm:hidden flex-col justify-center items-center gap-1.5 rounded-lg p-2 text-white transition-colors hover:bg-white/10"
        >
          <span
            className={`h-0.5 w-6 bg-white transition-all duration-300 ${
              isMobileMenuOpen ? "translate-y-2 rotate-45" : ""
            }`}
          />

          <span
            className={`h-0.5 w-6 bg-white transition-all duration-300 ${
              isMobileMenuOpen ? "opacity-0" : ""
            }`}
          />

          <span
            className={`h-0.5 w-6 bg-white transition-all duration-300 ${
              isMobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {isMobileMenuOpen && isLoggedIn !== null && (
        <div className="absolute left-0 top-full w-full border-b border-white/10 bg-black/95 p-4 shadow-2xl backdrop-blur-2xl sm:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/loadouts"
              onClick={closeMobileMenu}
              className={navbarLinkMobile}
            >
              Loadouts
            </Link>

            <Link
              href="/create"
              onClick={closeMobileMenu}
              className={navbarLinkMobile}
            >
              Create
            </Link>

            {!isLoggedIn ? (
              <Link
                href="/auth/login"
                onClick={closeMobileMenu}
                className={navbarLinkMobile}
              >
                Login
              </Link>
            ) : (
              <>
                <div className="my-2 border-t border-white/10" />

                <p className="px-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Account
                </p>

                {isAdmin && (
                  <Link
                    href="/dashboard"
                    onClick={closeMobileMenu}
                    className={navbarLinkMobile}
                  >
                    Admin dashboard
                  </Link>
                )}

                {userId && (
                  <Link
                    href={`/profile/${userId}`}
                    onClick={closeMobileMenu}
                    className={navbarLinkMobile}
                  >
                    Profile
                  </Link>
                )}

                <form onSubmit={handleSubmit}>
                  <button
                    type="submit"
                    className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-red-400 transition-colors hover:bg-red-400/10 hover:cursor-pointer"
                  >
                    Logout
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
