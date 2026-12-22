"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Item {
  count: string;
}

export default function ShowAmountsCard() {
  const [users, setUsers] = useState<Item[]>([]);
  const [guns, setGuns] = useState<Item[]>([]);
  const [attachment, setAttachments] = useState<Item[]>([]);
  const [loadouts, setLoadouts] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAmounts = async () => {
      try {
        const responses = await Promise.all([
          fetch("/api/fetch/users/amount"),
          fetch("/api/fetch/guns/amount"),
          fetch("/api/fetch/attachments/amount"),
          fetch("/api/fetch/loadouts/amount"),
        ]);

        if (responses.some((response) => !response.ok)) {
          throw new Error("One or more requests failed");
        }

        const [resultUsers, resultGuns, resultAttach, resultLoadouts] =
          await Promise.all(responses.map((response) => response.json()));

        setUsers(resultUsers);
        setGuns(resultGuns);
        setAttachments(resultAttach);
        setLoadouts(resultLoadouts);
      } catch {
        toast.error("Error fetching amounts");
      } finally {
        setLoading(false);
      }
    };

    fetchAmounts();
  }, []);

  const items = [
    ...loadouts.map((item) => ({
      title: "Loadouts",
      count: item.count,
    })),
    ...guns.map((item) => ({
      title: "Guns",
      count: item.count,
    })),
    ...users.map((item) => ({
      title: "Users",
      count: item.count,
    })),
    ...attachment.map((item) => ({
      title: "Attachments",
      count: item.count,
    })),
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-xl bg-white/10 p-5 sm:p-6 animate-pulse"
          >
            <div className="mb-4 h-4 w-24 rounded bg-gray-200" />
            <div className="h-8 w-16 rounded-lg bg-gray-300" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ">
      {items.map((item) => (
        <div
          key={item.title}
          className="flex min-w-0 flex-col justify-between rounded-xl bg-black/60 backdrop-blur-2xl p-6 transition-colors duration-200 sm:p-6"
        >
          <h2 className="text-lg font-medium sm:text-xl lg:text-2xl">
            {item.title}
          </h2>

          <span className="mt-3 wrap-break-words text-2xl font-semibold text-amber-400 sm:text-3xl">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}
