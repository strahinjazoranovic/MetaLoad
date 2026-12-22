"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import ManageTable from "../table/manageTable";
import DeleteModal from "../modals/deleteModal";
import { Button } from "../../../ui/button";
import Image from "next/image";

interface Guns {
  id: number;
  name: string;
  image_url: string;
  created_at: Date;
  tier: string;
  type: string;
  tier_id: number;
  type_id: number;
  game: number;
}

interface Tiers {
  id: number;
  title: string;
}

interface Games {
  id: number;
  name: string;
}

interface Type {
  id: number;
  name: string;
}

export default function ManageGunsTable() {
  const [guns, setGuns] = useState<Guns[]>([]);
  const [tiers, setTiers] = useState<Tiers[]>([]);
  const [games, setGames] = useState<Games[]>([]);
  const [types, setTypes] = useState<Type[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit states
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editTier, setEditTier] = useState<number | null>(null);
  const [editTierId, setEditTierId] = useState<number | null>(null);
  const [editGame, setGameType] = useState("");
  const [editGameId, setEditGameId] = useState<number | null>(null);
  const [editType, setEditType] = useState<number | null>(null);
  const [editTypeId, setEditTypeId] = useState<number | null>(null);

  // Delete states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const columns = [
    {
      header: "Image",
      accessor: "image_url",
      render: (gun: Guns) => (
        <Image
          height={320}
          width={1060}
          src={gun.image_url || "/images/placeholderGun.avif"}
          alt={gun.name}
          draggable={false}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/placeholderGun.avif";
          }}
          className="w-24 h-24 object-contain rounded-md"
          priority
        />
      ),
    },
    {
      header: "Name",
      accessor: "name",
    },
    {
      header: "Created at",
      accessor: "created_at",
      render: (gun: Guns) => new Date(gun.created_at).toLocaleDateString(),
    },
    {
      header: "Game",
      accessor: "game",
    },
    {
      header: "Type",
      accessor: "type",
    },
    {
      header: "Tier",
      accessor: "tier",
    },
  ] satisfies import("../table/manageTable").Column<Guns>[];

  useEffect(() => {
    const fetchObjects = async () => {
      try {
        // Fetch objects from API
        const [responseGuns, responseTiers, responseTypes] = await Promise.all([
          fetch("/api/fetch/guns/noAttachments"),
          fetch("/api/fetch/tiers"),
          fetch("/api/fetch/guns/type"),
        ]);

        // Check responses
        if (!responseGuns.ok) {
          toast.error("Failed to fetch guns");
          return;
        }

        if (!responseTiers.ok) {
          toast.error("Failed to fetch tiers");
          return;
        }

        if (!responseTypes.ok) {
          toast.error("Failed to fetch gun types");
          return;
        }

        const [resultGuns, resultTiers, resultTypes] = await Promise.all([
          responseGuns.json(),
          responseTiers.json(),
          responseTypes.json(),
        ]);

        // Update state
        setGuns(resultGuns);
        setTiers(resultTiers);
        setTypes(resultTypes);
      } catch (error) {
        toast.error("Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchObjects();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const res = await fetch("/api/update/guns", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId,
          name: editName,
          tier_id: editTierId,
          type_id: editTypeId,
          // game: editGameId,
        }),
      });

      // If the response failed show an error message and return
      if (!res.ok) {
        toast.error("Update failed");
        return;
      }

      // Set data to the json response
      const data = await res.json();

      // Update guns after the response is ok
      setGuns((prev) =>
        prev.map((gun) =>
          gun.id === editId
            ? {
                ...gun,
                ...data,
                tier:
                  tiers.find((tier) => tier.id === Number(data.tier_id))
                    ?.title ?? "",
                type:
                  types.find((type) => type.id === Number(data.type_id))
                    ?.name ?? "",
              }
            : gun,
        ),
      );

      // Reset the form
      setEditId(null);
      setEditName("");
      setEditTier(null);
      setEditType(null);
      setEdit(false);

      // If everything above went correct show this succes message
      toast.success("Gun updated");
    } catch {
      toast.error("Failed to update gun");
    } finally {
      setUpdating(false);
    }
  };

  // Delete handler
  const handleDelete = async (id: number) => {
    setDeleting(true);

    try {
      const res = await fetch("/api/delete/guns", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      // If the response is not ok show this message and return
      if (!res.ok) {
        toast.error("Delete failed");
        return;
      }

      // After the response is ok filter through the guns
      setGuns((prev) => prev.filter((g) => g.id !== id));

      // Hide the modal and reset the form
      setShowDeleteModal(false);
      setDeleteId(null);
      setEditId(null);

      // After everything show this message
      toast.success("Gun deleted successfully");
    } catch {
      toast.error("Failed to delete gun");
    } finally {
      setDeleting(false);
    }
  };

  const editCard =
    "bg-black/80 backdrop-blur-2xl rounded-xl shadow-2xl flex flex-col items-center w-full max-w-md p-4 sm:p-6";

  return (
    <>
      <ManageTable
        data={guns}
        title="Guns"
        columns={columns}
        loading={loading}
        onEdit={(gun) => {
          setEditId(gun.id);
          setEditName(gun.name);
          setEditTierId(gun.tier_id);
          setEditTypeId(gun.type_id);
          setEdit(true);
        }}
        onDelete={(gun) => {
          setShowDeleteModal(true);
          setDeleteId(gun.id);
        }}
        emptyMessage="No guns found."
      />

      {edit && editId !== null && (
        <form onSubmit={handleUpdate}>
          <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center z-50 bg-grey bg-opacity-50 backdrop-blur-sm px-2">
            <div className={editCard}>
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-center">
                Edit gun
              </h2>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full border rounded p-2"
                required
                autoFocus
              />
              <select
                value={editTierId ?? ""}
                onChange={(e) => {
                  setEditTierId(Number(e.target.value));
                }}
                className="w-full mt-3 border rounded p-2"
                required
              >
                <option value="" disabled>
                  Select an tier
                </option>

                {tiers.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.title}
                  </option>
                ))}
              </select>
              <select
                value={editTypeId ?? ""}
                onChange={(e) => {
                  setEditTypeId(Number(e.target.value));
                }}
                className="w-full mt-3 border rounded p-2"
                required
              >
                <option value="" disabled>
                  Select an type
                </option>

                {types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {/* <select
                value={editGameId ?? ""}
                onChange={(e) => {
                  setEditGameId(Number(e.target.value));
                }}
                className="w-full mt-3 border rounded p-2"
                required
              >
                <option value="" disabled>
                  Select an game
                </option>

                {games.map((game) => (
                  <option key={game.id} value={game.id}>
                    {game.name}
                  </option>
                ))}
              </select> */}
              <div className="w-full flex flex-row gap-2 justify-between mt-3">
                <Button
                  type="submit"
                  className="w-full"
                  variant="confirm"
                  disabled={updating || editId === null}
                  onClick={async () => {
                    if (editId === null) {
                      toast.error("Id not found");
                      return;
                    }
                  }}
                >
                  {updating ? "Saving changes..." : "Save changes"}
                </Button>

                <Button
                  type="button"
                  className="w-full"
                  variant="destructive"
                  disabled={deleting}
                  onClick={() => {
                    setEdit(false);
                  }}
                >
                  Cancel edit
                </Button>
              </div>
            </div>
          </div>
        </form>
      )}

      {showDeleteModal && (
        <DeleteModal
          type="guns"
          deleteId={deleteId}
          setDeleteId={setDeleteId}
          showDeleteModal={showDeleteModal}
          setShowDeleteModal={setShowDeleteModal}
          onDeleteSuccess={(id) => {
            setGuns((prev) => prev.filter((gun) => gun.id !== id));
          }}
        />
      )}
    </>
  );
}
