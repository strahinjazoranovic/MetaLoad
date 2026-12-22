"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { userSessionCheck } from "../../checks/userSessionCheck";
import AccountNotFoundCard from "../cards/accountNotFoundCard";
import { useParams } from "next/navigation";
import UserNotFoundCard from "../cards/userNotFoundCard";

export default function ProfileCard() {
  const params = useParams<{ userId: string }>();
  const profileUserId = params.userId;

  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const [name, setName] = useState<string | null>(null);
  const [userSince, setUserSince] = useState<string | null>(null);
  const [userType, setUserType] = useState<boolean | null>(null);
  const [userLoadoutsCount, setUserLoadoutsCount] = useState<number | null>(
    null,
  );

  const [error, setError] = useState<number | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const dataSession = await userSessionCheck();

        setIsLoggedIn(Boolean(dataSession.authenticated));

        const userId = Number(profileUserId);

        // If the userId is missing dont continue fetching
        if (!userId) {
          return;
        }

        const dataParams = await fetch(`/api/fetch/users/${userId}`);

        // if dataParams response is not ok show this error
        if (!dataParams.ok) {
          if (dataParams.status === 404) {
            setError(dataParams.status);
          } else {
            toast.error("Error fetching user, errorcode: " + dataParams.status);
          }

          return;
        }

        // Use userId to fetch how many loadouts the user has made
        const loadoutsAmountData = await fetch(
          `/api/fetch/users/loadoutsAmount?userId=${userId}`,
        );

        if (!loadoutsAmountData.ok) {
          toast.error("Error fetching loadouts count from user");
          return;
        }

        const loadoutsAmountResponse = await loadoutsAmountData.json();
        const userData = await dataParams.json();

        // Set user information from params response
        setName(userData.user?.username ?? "User");
        setUserType(userData.user?.admin ?? false);
        setUserSince(userData.user?.since ?? "Unknown");
        setUserLoadoutsCount(loadoutsAmountResponse.count);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [profileUserId]);

  const formattedUserSince = userSince
    ? new Date(userSince).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Unknown";

  // If the error code returns not found show the userNotFoundCard
  if (error === 404) {
    return <UserNotFoundCard />;
  }

  // If the user is not logged and the website is not loading show him the AccountNotFoundCard
  if (!isLoggedIn && !loading) {
    return <AccountNotFoundCard />;
  }

  // Return an page first with an skeleton then with real data
  // Return skeleton while loading, otherwise show profile
  return loading ? (
    <main className="mx-auto pt-20 w-full max-w-5xl mb-0 animate-pulse px-6 sm:pl-0 sm:pr-0 sm:mb-6">
      {/* Profile information skeleton */}
      <div className="bg-black/60 backdrop-blur-2xl rounded-xl space-y-2 p-4 sm:p-6">
        <div className="h-8 w-52 bg-white/20 rounded-md" />
        <div className="h-5 w-64 bg-white/20 rounded-md" />
        <div className="h-5 w-32 bg-white/20 rounded-md" />
      </div>
    </main>
  ) : (
    <main className="mx-auto pt-20 w-full max-w-5xl mb-0 px-6 sm:pl-0 sm:pr-0 sm:mb-6 z-10">
      <div className="bg-black/60 backdrop-blur-2xl rounded-xl p-4 sm:p-6">
        <div>
          <h1 className="text-4xl text-amber-400 font-bold">
            {name ?? "User"}
          </h1>
          <h1 className="text-md">
            {userType ? "Admin" : "User"} since {formattedUserSince}
          </h1>
        </div>
        <div>
          <h1 className="text-md">
            Loadouts: {userLoadoutsCount ?? "Unknown"}
          </h1>
        </div>
      </div>
    </main>
  );
}
