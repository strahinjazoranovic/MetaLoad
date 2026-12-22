"use client";
import React, { useEffect, useState } from "react";
import BreadCrumbs from "./breadCrumbs";
import { Button } from "../../../ui/button";
import { toast } from "sonner";

// Define games
type Game = {
  id: number;
  game: string;
};

// Define tier
type Tier = {
  id: number;
  title: string;
};

interface GunType {
  id: number;
  name: string;
}

export default function CreateGunCard() {
  const [gunForm, setGunForm] = useState({
    name: "",
    game: "",
    tier: "",
    image_url: "",
    type: "",
    created_at: "",
  });

  const inputStyle =
    "p-2 rounded w-full text-black bg-white border-2 border-gray-300 focus:outline-none focus:ring-amber-300 focus:ring-2 focus:ring-amber-300 transition";

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [gunTypes, setGunTypes] = useState<GunType[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tierFetch, gamesFetch, gunTypeFetch] = await Promise.all([
          fetch("/api/fetch/tiers"),
          fetch("/api/fetch/games"),
          fetch("/api/fetch/guns/type/"),
        ]);

        const [tierRes, gamesRes, gunTypeRes] = await Promise.all([
          tierFetch.json(),
          gamesFetch.json(),
          gunTypeFetch.json(),
        ]);

        setTiers(tierRes);
        setGames(gamesRes);
        setGunTypes(gunTypeRes);
      } catch (error) {
        toast.error("Error fetching data");
      }
    };

    fetchData();
  }, []);

  // Handle image upload upload
  async function handleImageUpload(): Promise<string> {
    if (!file) {
      throw new Error("Please select an image");
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Image upload failed");
      }

      const imageUrl = result.image_url;

      if (typeof imageUrl !== "string" || imageUrl.trim() === "") {
        throw new Error("Upload API did not return a valid image_url");
      }

      return imageUrl;
    } finally {
      setUploading(false);
    }
  }

  // Handle gun submit
  async function handleGunSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const imageUrl = await handleImageUpload();

      // Prevent undefined or empty image URLs
      if (!imageUrl || imageUrl === "undefined") {
        throw new Error("Image URL is missing");
      }

      const formData = new FormData();

      formData.append("name", gunForm.name);
      formData.append("game", gunForm.game);
      formData.append("tier_id", gunForm.tier);
      formData.append("type_id", gunForm.type);
      formData.append("image_url", imageUrl);
      formData.append("created_at", new Date().toISOString());

      const res = await fetch("/api/create/gun", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create gun");
      }

      toast.success("Gun created!");

      setGunForm({
        name: "",
        game: "",
        tier: "",
        type: "",
        image_url: "",
        created_at: "",
      });

      setFile(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl pt-20 p-6 lg:px-0">
      <BreadCrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Create", href: "/dashboard/create" },
          { label: "Guns" },
        ]}
      />
      <h1 className="font-extrabold text-2xl sm:text-3xl md:text-4xl">
        Create <span className="text-amber-400">guns</span>
      </h1>
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-lg p-6 mt-3 rounded-lg w-full">
        <form onSubmit={handleGunSubmit} className="flex flex-col gap-4">
          <input
            placeholder="Gun name"
            value={gunForm.name}
            onChange={(e) =>
              setGunForm((f) => ({ ...f, name: e.target.value }))
            }
            className={inputStyle}
            required
          />
          <select
            value={gunForm.game}
            onChange={(e) =>
              setGunForm((f) => ({ ...f, game: e.target.value }))
            }
            className={inputStyle}
            required
          >
            <option value="">Select game</option>
            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.game}
              </option>
            ))}
          </select>
          <select
            value={gunForm.tier}
            onChange={(e) =>
              setGunForm((f) => ({ ...f, tier: e.target.value }))
            }
            className={inputStyle}
            required
          >
            <option value="">Select tier</option>

            {tiers.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.title}
              </option>
            ))}
          </select>
          <select
            value={gunForm.type}
            onChange={(e) =>
              setGunForm((f) => ({ ...f, type: e.target.value }))
            }
            className={inputStyle}
            required
          >
            <option value="">Select gun type</option>

            {gunTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          <div>
            <label
              htmlFor="file-upload"
              className="border border-dashed rounded-lg p-3 cursor-pointer block hover:border-amber-400"
            >
              {file ? file.name : "Choose an image"}
            </label>

            <input
              id="file-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0] ?? null;
                setFile(selectedFile);
              }}
            />
          </div>

          <Button type="submit" className="w-full" disabled={uploading}>
            {uploading ? "Creating gun..." : "Create gun"}
          </Button>
        </form>
      </div>
    </div>
  );
}
