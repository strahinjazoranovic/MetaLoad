"use client";
import LoadoutFilterModal from "../../ui/modals/loadoutFilterModal";
import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

interface Attachment {
  id: number;
  name: string;
  type: string;
}

interface Gun {
  attachments: Attachment[];
  id: number;
  user_id: number;
  gun_name: string;
  gun_type: string;
  tier_id: number;
  username: string;
  image_url: string;
  usability: number;
}

interface TypeWeapons {
  id: number;
  name: string;
}

interface Tiers {
  id: number;
  title: string;
}

export default function LoadoutCard() {
  const [loadouts, setLoadouts] = useState<Gun[]>([]);
  const [user_id, setUser_id] = useState<number | null>(null);
  const [typeWeapons, setTypeWeapons] = useState<TypeWeapons[]>([]);
  const [tiers, setTiers] = useState<Tiers[]>([]);

  const [loading, setLoading] = useState(true);
  const [visibleAttachments, setVisibleAttachments] = useState<Set<string>>(
    new Set(),
  );

  const [search, setSearch] = useState("");
  const [filterModal, setFilterModal] = useState(false);
  const [selectedWeapons, setSelectedWeapons] = useState<number[]>([]);
  const [selectedTiers, setSelectedTiers] = useState<number[]>([]);
  const [appliedWeapons, setAppliedWeapons] = useState<number[]>([]);
  const [appliedTiers, setAppliedTiers] = useState<number[]>([]);

  useEffect(() => {
    const fetchLoad = async () => {
      try {
        // Fetch loadouts based on their tier
        const response = await fetch("/api/fetch/loadouts/tier");

        // If response is not show this error with status
        if (!response.ok) {
          toast.error(`Failed to fetch loadouts: ${response.status}`);
          return;
        } else {
          // Define responseData with response and setLoadouts + user_id to that response
          const responseData = await response.json();
          setLoadouts(responseData);
          setUser_id(responseData.user_id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const fetchData = async () => {
      try {
        // Fetch loadouts based on their tier
        const [gunsResponse, tiersResponse] = await Promise.all([
          fetch("/api/fetch/guns/type"),
          fetch("/api/fetch/tiers"),
        ]);

        // If response is not ok show this error with status
        if (!gunsResponse.ok || !tiersResponse.ok) {
          toast.error("Failed to fetch data");
          return;
        } else {
          // Define responseData with response.json and set an objectg
          const dataGuns = await gunsResponse.json();
          const dataTiers = await tiersResponse.json();

          // Set objects to their data
          setTypeWeapons(dataGuns);
          setTiers(dataTiers);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    fetchLoad();
  }, []);

  // This is used to dispay attachments when clicking on an loadout
  function toggleAttachments(id: number) {
    setVisibleAttachments((prev) => {
      const newSet = new Set(prev);

      if (newSet.has(String(id))) {
        newSet.delete(String(id));
      } else {
        newSet.add(String(id));
      }

      return newSet;
    });
  }

  function handleFilterChange(id: number, type: "weapon" | "tier") {
    if (type === "weapon") {
      setSelectedWeapons((prev) =>
        prev.includes(id)
          ? prev.filter((weaponId) => weaponId !== id)
          : [...prev, id],
      );
    } else {
      setSelectedTiers((prev) =>
        prev.includes(id)
          ? prev.filter((tierId) => tierId !== id)
          : [...prev, id],
      );
    }
  }

  // HandleFiltter change so when clicking the button in the modal
  function handleFilter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAppliedWeapons(selectedWeapons);
    setAppliedTiers(selectedTiers);
    setFilterModal(false);
  }

  // Show filtered loadouts
  const filteredLoadouts = loadouts.filter((loadout) => {
    const matchesWeapon =
      appliedWeapons.length === 0 ||
      appliedWeapons.includes(
        typeWeapons.find((weapon) => weapon.name === loadout.gun_type)?.id ??
          -1,
      );

    const matchesTier =
      appliedTiers.length === 0 || appliedTiers.includes(loadout.tier_id);

    const matchesSearch =
      loadout.gun_name.toLowerCase().includes(search.toLowerCase()) ||
      loadout.gun_type.toLowerCase().includes(search.toLowerCase());

    // Return all conditions together
    return matchesWeapon && matchesTier && matchesSearch;
  });

  // For clearing filters
  const handleClearFilters = () => {
    setSelectedWeapons([]);
    setSelectedTiers([]);
  };

  return (
    <div>
      <h1 className="text-center text-4xl text-amber-400 font-extrabold">
        Loadouts
      </h1>

      <div className="max-w-5xl w-full flex flex-row justify-between mt-3 mb-3 gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Start searching..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-black/60 backdrop-blur-xl w-full border-2 border-zinc-600 rounded-lg focus:border-amber-400 focus:outline-none p-3 sm:px-6 py-4 "
          />
        </div>

        <div>
          <Button className="h-full" onClick={() => setFilterModal(true)}>
            Open filter menu
          </Button>
        </div>
      </div>

      {/* If there are no loadouts found */}
      {!loading && filteredLoadouts.length === 0 && (
        <div className="flex gap-4 flex-col w-full backdrop-blur-2xl mb-4 bg-black/60 shadow-lg p-4 rounded-lg sm:p-6">
          <h1>
            No loadouts found.<br></br> Head to create to make one
          </h1>
          <Link href="/create">
            <Button className="w-full">Create an loadout</Button>
          </Link>
        </div>
      )}

      <LoadoutFilterModal
        isOpen={filterModal}
        onClose={() => setFilterModal(false)}
        onSubmit={handleFilter}
        loading={loading}
        typeWeapons={typeWeapons}
        tiers={tiers}
        selectedWeapons={selectedWeapons}
        selectedTiers={selectedTiers}
        handleFilterChange={handleFilterChange}
        handleClearFilters={handleClearFilters}
      />

      {/* Loadout loading skeletons */}
      {loading &&
        [...Array(2)].map((_, i) => (
          <div
            key={i}
            className="w-full bg-black/60 shadow-lg p-4 mb-6 rounded-lg animate-pulse sm:p-6"
          >
            {/* Category title skeleton */}
            <div className="h-9 w-64 bg-white/20 rounded mb-4" />

            {/* Loadout card skeleton */}
            <div className="bg-black/60 backdrop-blur-2xl rounded-lg p-4 sm:p-6">
              <div className="flex items-center justify-between gap-6">
                <div className="flex flex-col gap-4">
                  {/* Gun name skeleton */}
                  <div className="h-7 w-16 bg-white/20 rounded" />
                  <div className="h-4 w-24 bg-white/20 rounded" />
                  <div className="h-4 w-24 bg-white/20 rounded sm:w-48" />
                </div>

                {/* Weapon image skeleton */}
                <div className="w-30 h-[86.75px] bg-white/20 rounded-lg shrink-0 sm:w-60" />
              </div>
            </div>
          </div>
        ))}

      {/* If its not loading and guns array is more than 0 show this part */}
      {!loading &&
        loadouts.length > 0 &&
        Object.entries(
          filteredLoadouts.reduce(
            (groups, loadout) => {
              if (!groups[loadout.tier_id]) {
                groups[loadout.tier_id] = [];
              }

              groups[loadout.tier_id].push(loadout);
              return groups;
            },
            {} as Record<string, Gun[]>,
          ),
        ).map(([tier, tierLoadouts]) => (
          <div
            key={tier}
            className="flex gap-4 flex-col w-full backdrop-blur-2xl bg-black/60 p-4 rounded-lg max-w-5xl mb-6 sm:p-6"
          >
            {/* Tier heading */}
            <h2 className=" font-extrabold text-amber-400 text-3xl sm:text-4l">
              {tier}
            </h2>

            {/* Loadouts belonging to this meta */}
            {tierLoadouts.map((loadout) => (
              <div
                key={loadout.id}
                className="bg-black/60 backdrop-blur-2xl shadow-lg p-3 rounded-lg sm:p-4"
              >
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => toggleAttachments(loadout.id)}
                >
                  <div className="flex flex-col items-start space-y-0 sm:space-y-1">
                    <div className="font-bold text-2xl min-w-25 sm:text-3xl sm:min-w-50">
                      {loadout.gun_name}
                    </div>
                    <h1 className="text-green-500">{loadout.gun_type}</h1>
                    <div className="flex flex-row gap-4">
                      <div className="flex flex-row items-center gap-2 w-full sm:gap-3">
                        <span className="">Usability</span>
                        <span
                          className={`font-bold shrink-0 ${
                            loadout.usability < 4
                              ? "text-red-500"
                              : loadout.usability <= 6
                                ? "text-amber-500"
                                : "text-green-500"
                          }`}
                        >
                          {loadout.usability}/10
                        </span>

                        <div className="flex-1 h-4 min-w-10 bg-zinc-900 rounded-md overflow-hidden sm:min-w-20">
                          <div
                            className={`h-full rounded-md transition-all duration-700 ease-out ${
                              loadout.usability < 4
                                ? "bg-red-500"
                                : loadout.usability <= 6
                                  ? "bg-amber-400"
                                  : "bg-green-500"
                            }`}
                            style={{
                              width: `${(loadout.usability / 10) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <Image
                    height={320}
                    width={1060}
                    src={loadout.image_url || "/images/fallback.png"}
                    draggable={false}
                    alt={loadout.gun_name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/placeholderGun.avif";
                    }}
                    className="w-4/10 h-auto rounded-lg"
                    priority
                  />
                </div>

                <div
                  className={`transition-all duration-500 ease-in-out overflow-hidden ${
                    visibleAttachments.has(String(loadout.id))
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="flex flex-col gap-3 mt-3">
                    {loadout.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex justify-between p-4 bg-neutral-800 rounded-lg shadow-lg"
                      >
                        <div className="pr-2 text-green-500">
                          {attachment.type}
                        </div>
                        <div className="pl-2">{attachment.name}</div>
                      </div>
                    ))}

                    <div className="text-white flex justify-center items-center">
                      <span>
                        Class made by:{" "}
                        <a href={`/profile/${loadout.user_id}`}>
                          <span className="font-bold text-amber-400">
                            {loadout.username}
                          </span>
                        </a>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
