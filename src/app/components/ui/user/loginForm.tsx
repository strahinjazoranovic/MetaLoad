"use client";
import { FormEvent, useEffect, useState } from "react";
import { userSessionCheck } from "../../checks/userSessionCheck";
import { Button } from "../../../ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const inputStyle =
    "p-2 mb-4 rounded w-full text-black bg-white border-2 border-gray-300 focus:outline-none focus:ring-amber-300 focus:ring-2 focus:ring-amber-300 transition";

  // Fetch if an user is in an session or not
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

  function toOptionalString(
    value: FormDataEntryValue | null,
  ): string | undefined {
    if (typeof value !== "string") {
      return undefined;
    }

    const trimmedValue = value.trim();
    return trimmedValue ? trimmedValue : undefined;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    const formData = new FormData(form);
    const username = toOptionalString(formData.get("username"));
    const password = toOptionalString(formData.get("password"));

    // If the user is already logged in and he tries to submit again show him this message
    if (isLoggedIn) {
      toast.success("You are already logged in!");
      setLoading(false);
      return;
    }

    // Try login route
    try {
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      // If the login response was ok show an success message and route the user to loadouts
      if (loginResponse.ok) {
        toast.success("Login succesfull, " + "Welcome " + username);
        router.push("/loadouts");
      } else {
        toast.error("Login failed, " + "error code: " + loginResponse.status);
      }

      // Error responses
      if (!loginResponse.ok) {
        if (loginResponse.status === 401) {
          toast.error("Invalid email or password.");
        } else if (loginResponse.status === 500) {
          toast.error("Internal server error. Please try again later.");
        } else {
          toast.error(
            `Something went wrong. Error code: ${loginResponse.status}`,
          );
        }

        setLoading(false);
        return;
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="relative h-screen w-full">
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-6 lg:p-0">
        <div className="flex rounded-lg backdrop-blur-2xl bg-black/60 gap-4 w-full p-4 lg:w-1/3 lg:p-6">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col w-full items-start"
          >
            <h1 className="text-3xl text-amber-400">Log in</h1>
            <h1 className="text-sm mb-4 mt-1">
              Login into an existing account
            </h1>
            <input
              placeholder="Username"
              value={form.username}
              name="username"
              onChange={(e) =>
                setForm((f) => ({ ...f, username: e.target.value }))
              }
              className={inputStyle}
              minLength={3}
              required
            />
            <input
              placeholder="Password"
              name="password"
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
              className={inputStyle}
              minLength={8}
              required
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && (
                <div className="flex items-center gap-2">
                  <span>Logging in</span>
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="black"
                      strokeWidth="6"
                    />
                    <path
                      className="opacity-75"
                      fill="white"
                      d="M12 2a10 10 0 1 1-7.07 2.93l1.42 1.42A8 8 0 1 0 12 4V2z"
                    />
                  </svg>
                </div>
              )}
              {!loading && "Login"}
            </Button>
            <Link href="/auth/register">
              <h1 className="underline hover:cursor-pointer mt-2">
                Don&apos;t have an account? Register
              </h1>
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
