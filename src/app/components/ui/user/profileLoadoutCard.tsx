"use client";
import { userSessionCheck } from "../../checks/userSessionCheck";
import LoadoutEditModal from "../modals/loadoutEditModal";
import DeleteModal from "../modals/deleteModal";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import Image from "next/image";
import { toast } from "sonner";

interface Gun {
  attachments: Attachments[];
  user_id: number;
  id: number;
  gun_name: string;
  gun_type: string;
  game_name: string;
  loadout_name: string;
  image_url: string;
  usability: number;
}

interface Attachments {
  id: number;
  name: string;
  type: string;
}

interface attachment_types {
  id: number;
  name: string;
}

export default function ProfileLoadoutCard() {
  const params = useParams<{ userId: string }>();
  const [userId, setUserId] = useState<number | null>(null);
  const profileUserId = params.userId;

  const [loadouts, setLoadouts] = useState<Gun[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [visibleAttachments, setVisibleAttachments] = useState<Set<string>>(
    new Set(),
  );

  const [attachments, setAttachments] = useState<Attachments[]>([]);
  const [attachmentTypes, setAttachmentType] = useState<attachment_types[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit states
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [editUsability, setEditUsability] = useState(1);
  const [editAttachments, setEditAttachments] = useState<Attachments[]>([]);

  // Delete states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check whether the user is logged in
        const dataSession = await userSessionCheck();
        setIsLoggedIn(Boolean(dataSession.authenticated));
        setUserId(Number(dataSession.user?.id));

        const userId = Number(profileUserId);

        // If the userId is missing dont continue fetching
        if (!userId) {
          return;
        }

        const dataParams = await fetch(`/api/fetch/users/${userId}`);

        // If the dataParams response is not ok show this error and return
        if (!dataParams.ok) {
          toast.error(
            "Error fetching username, errorcode: " + dataParams.status,
          );
          return;
        }

        // Set userData to dataParams.json and use that for the username
        const userData = await dataParams.json();
        setUsername(userData.user?.username ?? "");

        // Fetch loadouts only when authenticated
        const dataLoad = await fetch(
          `/api/fetch/loadouts/${encodeURIComponent(userId)}`,
        );

        // If dataLoad is not ok show this error and return
        if (!dataLoad.ok) {
          toast.error(`Error fetching loadouts: ${dataLoad.status}`);
          return;
        }

        // Define responseLoad
        const responseLoad = await dataLoad.json();

        // SetLoadouts to responseLoad
        setLoadouts(responseLoad);

        // Fetch attachments
        const [responseAttach, responseAttachType] = await Promise.all([
          fetch("/api/fetch/attachments"),
          fetch("/api/fetch/attachments/type"),
        ]);

        if (!responseAttach.ok || !responseAttachType.ok) {
          toast.error("Failed to fetch attachments");
          return;
        }

        const [resultAttach, resultAttachType] = await Promise.all([
          responseAttach.json(),
          responseAttachType.json(),
        ]);

        setAttachments(resultAttach);
        setAttachmentType(resultAttachType);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profileUserId]);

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

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editId === null) return;

    setUpdating(true);

    // Try update route with PUT method
    try {
      const res = await fetch("/api/update/loadouts", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editId,
          usability: editUsability,
          attachments: editAttachments.map((attachment) => attachment.id),
        }),
      });

      // if response is not ok show this message
      if (!res.ok) {
        toast.error("Update failed: " + res.status);
        return;
      }

      // Define data with the json
      const data = await res.json();

      // setLoadouts to previous state
      setLoadouts((prev) =>
        prev.map((loadout) =>
          loadout.id === editId
            ? {
                ...loadout,
                ...data,
                usability: editUsability,
                attachments: data.attachments ?? editAttachments,
              }
            : loadout,
        ),
      );

      setEditId(null);
      setEdit(false);
      toast.success("Loadout updated successfully");

      // Wait 1 second before reloading the page
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch {
      toast.error("Failed to update loadout");
    } finally {
      setUpdating(false);
    }
  };

  // Handler for changing attachment
  const handleAttachmentChange = (index: number, newAttachmentId: number) => {
    const selectedAttachment = attachments.find(
      (attachment) => attachment.id === newAttachmentId,
    );

    if (!selectedAttachment) return;

    setEditAttachments((prev) =>
      prev.map((attachment, i) =>
        i === index ? selectedAttachment : attachment,
      ),
    );
  };

  // Handler for changing attachment type
  const handleAttachmentTypeChange = (index: number, newType: string) => {
    const firstAttachment = attachments.find(
      (attachment) => attachment.type === newType,
    );

    if (!firstAttachment) return;

    setEditAttachments((prev) =>
      prev.map((attachment, i) => (i === index ? firstAttachment : attachment)),
    );
  };

  return (
    <div className="flex flex-col items-center p-6 sm:p-0">
      <div className="flex flex-col gap-4 bg-black/60 backdrop-blur-2xl max-w-5xl w-full rounded-xl mb-6 p-4 sm:p-6">
        {/* If there are no loadouts found */}
        {!loading && loadouts.length === 0 && (
          <h1>
            No loadouts created by{" "}
            <span className="text-amber-400">
              {username ? username : "Placeholder"}
            </span>
            .
          </h1>
        )}

        {/* Loading template */}
        {loading &&
          [...Array(1)].map((_, i) => (
            <main key={i}>
              <div className="h-10 w-full mb-2 bg-white/20 rounded animate-pulse  sm:w-120">
                {/* Username */}
              </div>
              <div className="w-full bg-white/10 shadow-lg mb-6 rounded-lg animate-pulse p-4 sm:p-6">
                <div className="flex items-center justify-between m-2">
                  <div className="flex flex-col items-start space-y-2">
                    {/* Gun name skeleton */}
                    <div className="h-7 w-16 bg-white/20 rounded" />
                    <div className="h-4 w-24 bg-white/20 rounded" />
                    <div className="h-4 w-24 bg-white/20 rounded sm:w-48" />
                  </div>

                  {/*  Image skeleton */}
                  <div className="w-72 ml-10 h-[86.75px] bg-white/20 rounded-lg animate-pulse"></div>
                </div>
              </div>
            </main>
          ))}

        {/* If its not loading and loadout array is more than 0 show this part */}
        {!loading && loadouts.length > 0 && (
          <h1 className=" text-xl sm:text-2xl">
            Loadouts made by{" "}
            <span className="text-amber-400 font-bold">
              {username ? username : "Placeholder"}
            </span>
          </h1>
        )}

        {/* If its not loading and loadout array is more than 0 show this part */}
        {!loading &&
          loadouts.length > 0 &&
          loadouts.map((loadout) => (
            <div
              key={loadout.id}
              className="bg-black/60 backdrop-blur-2xl w-full shadow-lg rounded-lg p-3 sm:p-6"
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
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  visibleAttachments.has(String(loadout.id))
                    ? "max-h-250 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="flex flex-col gap-3 mt-3">
                  {loadout.attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="flex justify-between p-4 bg-neutral-800 rounded-lg shadow-lg"
                    >
                      <div className="pr-2 font-bold text-green-500">
                        {attachment.type}
                      </div>
                      <div className="pl-2">{attachment.name}</div>
                    </div>
                  ))}

                  {loadout.user_id === userId && (
                    <div className="flex flex-row gap-4 w-full">
                      <Button
                        className="w-full"
                        onClick={() => {
                          setEditId(loadout.id);
                          setEditUsability(loadout.usability);
                          setEditAttachments([...loadout.attachments]);
                          setEdit(true);
                        }}
                      >
                        Edit loadout
                      </Button>
                      <Button
                        className="w-full"
                        variant="destructive"
                        onClick={() => {
                          setDeleteId(loadout.id);
                          setShowDeleteModal(true);
                        }}
                      >
                        Delete loadout
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
      </div>

      <LoadoutEditModal
        handleUpdate={handleUpdate}
        attachments={attachments}
        editAttachments={editAttachments}
        handleAttachmentChange={handleAttachmentChange}
        handleAttachmentTypeChange={handleAttachmentTypeChange}
        editUsability={editUsability}
        setEditUsability={setEditUsability}
        updating={updating}
        editId={editId}
        setEdit={setEdit}
        setEditId={setEditId}
        setEditAttachments={setEditAttachments}
      />

      <DeleteModal
        type="loadouts"
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
        onDeleteSuccess={(id) => {
          setLoadouts((prev) => prev.filter((loadout) => loadout.id !== id));
        }}
      />
    </div>
  );
}
