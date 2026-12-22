"use client";
import { useEffect, useState } from "react";
import { userSessionCheck } from "../../checks/userSessionCheck";
import { toast } from "sonner";

export default function Dashboard() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const dataSession = await userSessionCheck();

        // If data is missing show this error
        if (!dataSession) {
          toast.error("Session is missing");
          setLoading(false);
          return;
        }

        // Define username
        const username = dataSession.user?.username || "Admin";

        // Set state username
        setName(username);
      } catch (error) {
        console.error("Session error:", error);
        toast.error("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, []);

  // Page when the response is loading from the API
  if (loading)
    return (
      <div className="flex flex-row gap-4 text-5xl font-extrabold mb-3">
        <h1>Welcome</h1>
        <div className="h-12 w-60 rounded-lg bg-gray-300"></div>
      </div>
    );

  return (
    <div>
      <h1 className="mb-3 text-5xl font-extrabold">
        <span className="text-white">
          Welcome{" "}
          <span className="text-amber-400">{name ? name : "Admin"}</span>
        </span>
      </h1>
    </div>
  );
}
