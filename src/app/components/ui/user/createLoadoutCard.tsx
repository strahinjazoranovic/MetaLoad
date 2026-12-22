"use client";
import { userSessionCheck } from "../../checks/userSessionCheck";
import ReviewLoadoutModel from "../modals/reviewLoadoutModal";
import LoadoutSummeryCard from "../cards/loadoutSummeryCard";
import LoadoutMobileCard from "../cards/loadoutMobileCard";
import AccountNotFoundCard from "../cards/accountNotFoundCard";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../../../ui/button";
import Image from "next/image";
import { toast } from "sonner";

interface Gun {
  id: number;
  name: string;
  image_url: string;
}

interface AttachmentType {
  id: number;
  name: string;
}

interface Attachment {
  id: number;
  name: string;
}

type FormState = {
  name: string;
  username: string;
  created_by: number;
  loadout_id: number;
  [key: string]: any;
};

type AttachmentsBySlot = Record<string, Attachment[]>;

export default function CreateLoadoutCard() {
  const router = useRouter();

  const [guns, setGuns] = useState<Gun[]>([]);
  const [selectedGun, setSelectedGun] = useState("");
  const [gunImage, setGunImage] = useState("");
  const [gunName, setGunName] = useState("");
  const [selectedGunForm, setSelectedGunForm] = useState(false);

  const [usability, setUsability] = useState<number>(1);
  const [reviewLoadoutModel, setReviewLoadoutModel] = useState(false);

  const [user_id, setUser_id] = useState(0);
  const [loading, setLoading] = useState(true);

  const [attachmentTypes, setAttachmentTypes] = useState<AttachmentType[]>([]);
  const [attachments, setAttachments] = useState<AttachmentsBySlot>({});
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [loadingSlot, setLoadingSlot] = useState(false);

  const [form, setForm] = useState<FormState>({
    name: "",
    username: "",
    created_by: 0,
    loadout_id: 0,
  });

  const inputStyle =
    "p-2 rounded w-full text-black bg-white border-2 border-gray-300 focus:outline-none focus:ring-amber-300 focus:ring-2 transition";

  // Fetch initial data
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialData() {
      try {
        const [session, gunRes, typeRes] = await Promise.all([
          userSessionCheck(),
          fetch("/api/fetch/guns/noAttachments"),
          fetch("/api/fetch/attachments/type"),
        ]);

        // If the gun response or type response is not ok show this error
        if (!gunRes.ok || !typeRes.ok) {
          toast.error("Failed fetching initial data");
          return;
        }

        const gunData: Gun[] = await gunRes.json();
        const typeData: AttachmentType[] = await typeRes.json();

        if (cancelled) return;

        const userId = Number(session?.user?.id ?? 0);
        const username = session?.user?.username ?? "";

        setUser_id(userId);
        setGuns(gunData);
        setAttachmentTypes(typeData);

        setForm((prev) => ({
          ...prev,
          username,
          created_by: userId,
          ...Object.fromEntries(
            typeData.map((type) => [type.name, [{ name: "" }]]),
          ),
        }));
      } catch (error) {
        console.error(error);
        toast.error("Error fetching initial data");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch attachments for the selected slot
  useEffect(() => {
    if (!activeSlot || !selectedGun) return;
    if (attachments[activeSlot]) return;
    let cancelled = false;

    async function fetchAttachments() {
      setLoadingSlot(true);

      try {
        // Try an response that uses the type from the active slot
        const res = await fetch(
          `/api/fetch/attachments?type=${encodeURIComponent(activeSlot!)}`,
        );

        // If response for attachments is not ok show this message
        if (!res.ok) {
          toast.error("Failed fetching attachments");
          return;
        }

        const data: Attachment[] = await res.json();

        if (!cancelled) {
          setAttachments((prev) => ({
            ...prev,
            [activeSlot!]: data.map((att) => ({
              id: Number(att.id),
              name: att.name,
            })),
          }));
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          toast.error(`Error fetching ${activeSlot} attachments`);
        }
      } finally {
        if (!cancelled) {
          setLoadingSlot(false);
        }
      }
    }

    fetchAttachments();

    return () => {
      cancelled = true;
    };
  }, [activeSlot, selectedGun, attachments]);

  // Get selected attachments
  const selectedAttachments = attachmentTypes
    .map((type) => {
      const selectedId = form[type.name]?.[0]?.name;

      if (!selectedId) return null;

      const attachment = attachments[type.name]?.find(
        (att) => att.id === Number(selectedId),
      );

      return {
        type: type.name,
        id: selectedId,
        name: attachment?.name ?? "Loading attachment...",
      };
    })
    .filter((attachment) => attachment !== null);

  // Handle gun selection
  function handleSubmitGun(e: React.FormEvent) {
    e.preventDefault();

    const gun = guns.find((gun) => String(gun.id) === String(selectedGun));

    if (!gun) {
      toast.error("Please select a valid gun");
      return;
    }

    setAttachments({});
    setActiveSlot(null);

    setSelectedGunForm(true);
    setGunImage(gun.image_url);
    setGunName(gun.name);

    setForm((prev) => ({
      ...prev,
      name: gun.name,
      ...Object.fromEntries(
        attachmentTypes.map((type) => [type.name, [{ name: "" }]]),
      ),
    }));
  }

  // Handle attachment selection
  function handleAttachmentChange(slot: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [slot]: [{ name: value }],
    }));

    // Close the activeSlot when the user clicks on an attachment
    setActiveSlot("");
  }

  // Handle review loadout submission
  async function handleSubmitReviewLoadout(e: React.FormEvent) {
    // Prevents default and stops the form from submtting
    e.preventDefault();
    e.stopPropagation();

    const formattedAttachments = attachmentTypes
      .filter((type) => form[type.name]?.[0]?.name)
      .map((type) => Number(form[type.name][0].name));

    // If an user tries to submit less than 5 attachments in an loadout show this message
    if (formattedAttachments.length < 5) {
      toast.info(
        "You need to select at least 5 attachments before submitting a loadout",
      );
      return;
    }

    // If the user has selected more than 5 attachments send this message
    if (formattedAttachments.length > 5) {
      toast.info(
        "You can only select 5 attachments before submitting a loadout",
      );
      return;
    }

    // Open the reviewModel
    setReviewLoadoutModel(true);
  }

  // Final submission handler
  async function handleSubmitLoadout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formattedAttachments = attachmentTypes
      .filter((type) => form[type.name]?.[0]?.name)
      .map((type) => Number(form[type.name][0].name));

    if (formattedAttachments.length !== 5) {
      toast.error("You must select exactly 5 attachments");
      return;
    }

    const payload = {
      name: form.name,
      gun_id: selectedGun,
      username: form.username,
      created_by: form.created_by,
      attachments: formattedAttachments,
      loadout_id: form.loadout_id,
      usability,
      user_id,
    };

    try {
      const res = await fetch("/api/create/loadout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        toast.error("Error creating loadout: " + (errData.error || ""));
        return;
      }

      toast.success("Loadout created!");

      setReviewLoadoutModel(false);
      setUsability(0);
      setSelectedGunForm(false);
      setSelectedGun("");
      setGunImage("");
      setGunName("");
      setAttachments({});
      setActiveSlot(null);

      setForm((prev) => ({
        name: "",
        username: prev.username,
        created_by: prev.created_by,
        loadout_id: 0,
        ...Object.fromEntries(
          attachmentTypes.map((type) => [type.name, [{ name: "" }]]),
        ),
      }));

      router.push("/loadouts");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  }

  // Generate attachment markers from API attachment types
  const attachmentSlots = attachmentTypes.map((type, index) => ({
    id: type.name,
    label: type.name,
    x: [5, 37, 35, 25, 51, 54, 68, 90][index] ?? 50,
    y: [36, 25, 50, 25, 74, 23, 60, 45][index] ?? 50,
  }));

  // Allow submitting is exactly 5 for the button state
  const allowSubmitting = selectedAttachments.length === 5;

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="mr-2 z-10">Loading session...</h1>

        <div className="h-12 w-12 animate-spin rounded-full border-[5px] border-solid border-gray-300 border-t-amber-400" />
      </div>
    );
  }

  // If the user is not logged in
  if (user_id === 0) {
    return <AccountNotFoundCard />;
  }

  return (
    <div className="pt-20 p-6 min-h-screen flex justify-center flex-col items-center sm:pt-20 pb-25 ">
      {!selectedGunForm && (
        <>
          <h2 className="text-3xl z-10 mb-2 font-extrabold sm:text-5xl">
            Create a <span className="text-amber-400">loadout</span>
          </h2>

          <div className="backdrop-blur-2xl bg-black/60 p-6 mt-3 rounded-lg z-10 w-full lg:w-2/4">
            <form onSubmit={handleSubmitGun}>
              <div className="flex flex-col gap-3">
                <select
                  value={selectedGun}
                  onChange={(e) => {
                    const value = e.target.value;

                    setSelectedGun(value);

                    const gun = guns.find((gun) => String(gun.id) === value);

                    setForm((prev) => ({
                      ...prev,
                      name: gun?.name ?? "",
                    }));
                  }}
                  className={inputStyle}
                  required
                >
                  <option value="">Select a gun</option>

                  {guns.map((gun) => (
                    <option key={gun.id} value={gun.id}>
                      {gun.name}
                    </option>
                  ))}
                </select>

                <input
                  placeholder="Username"
                  value={form.username}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^a-zA-Z]/g, "");

                    setForm((prev) => ({
                      ...prev,
                      username: value,
                    }));
                  }}
                  pattern="[A-Za-z]{3,}"
                  minLength={3}
                  title="Username must contain at least 3 letters and no numbers or special characters."
                  className={inputStyle}
                  required
                />

                <Button type="submit">Proceed with building the loadout</Button>
              </div>
            </form>
          </div>
        </>
      )}

      {selectedGunForm && (
        <form onSubmit={handleSubmitReviewLoadout} className="w-full">
          <div className="flex flex-col gap-3">
            {/* Weapon image and attachment markers */}
            <div className="fixed inset-0 z-0 overflow-hidden">
              <Image
                src={"/images/placeholderGun.avif"}
                alt={gunName}
                fill
                priority
                sizes="100vw"
                className="object-contain hidden lg:flex"
                draggable="false"
              />

              {attachmentSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  aria-label={`Select ${slot.label}`}
                  aria-pressed={activeSlot === slot.id}
                  onClick={() => setActiveSlot(slot.id)}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2
                    h-10 w-10 items-center justify-center
                    rounded-full border-2 border-dotted text-sm font-bold
                    transition-all hidden lg:flex
                    ${
                      activeSlot === slot.id
                        ? "scale-125 border-yellow-400 bg-black/90"
                        : "border-white bg-black/90 text-white hover:bg-zinc-900 hover:cursor-pointer"
                    }`}
                >
                  +
                </button>
              ))}
            </div>

            <div className="fixed top-24 left-12 z-1000 rounded-xl border-2 border-dashed p-6 border-amber-400 bg-black/60 backdrop-blur-2xl hidden lg:flex">
              <p className="">
                Click a + marker on the weapon to choose an attachment.
              </p>
            </div>

            {/* Centered attachment selector */}
            {activeSlot && (
              <div className="fixed inset-0 z-1001 flex items-center justify-center pointer-events-none backdrop-blur-md">
                <div className="pointer-events-auto w-[90%] max-w-md rounded-xl p-6 backdrop-blur-2xl bg-black/90 shadow-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-amber-400 text-xl">
                      {activeSlot} attachment
                    </h3>

                    <button
                      type="button"
                      onClick={() => setActiveSlot(null)}
                      className="text-white hover:text-amber-400 text-xl hover:cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-sm text-gray-400 mb-3">
                    Choose an attachment for this slot.
                  </p>

                  {loadingSlot ? (
                    <div className="flex justify-center p-6">
                      <span className="h-8 w-8 animate-spin rounded-full border-4 border-gray-400 border-t-amber-400" />
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                      {attachments[activeSlot]?.length ? (
                        attachments[activeSlot].map((option) => (
                          <div key={option.id} className="flex flex-col gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                handleAttachmentChange(activeSlot, "");
                              }}
                              className={`w-full rounded-lg border p-3 text-left transition hover:cursor-pointer
                              ${
                                !form[activeSlot]?.[0]?.name
                                  ? "border-red-400 bg-red-400/20 text-red-400"
                                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                              }`}
                            >
                              None selected
                            </button>
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => {
                                handleAttachmentChange(
                                  activeSlot,
                                  String(option.id),
                                );
                              }}
                              className={`w-full rounded-lg border p-3 text-left transition hover:cursor-pointer
                            ${
                              form[activeSlot]?.[0]?.name === String(option.id)
                                ? "border border-amber-400 bg-amber-400/20 text-amber-400"
                                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                            }`}
                            >
                              {option.name}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-400 text-center p-4">
                          No attachments available for type.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <LoadoutMobileCard
            attachments={attachments}
            attachmentTypes={attachmentTypes}
            selectedAttachments={selectedAttachments}
            form={form}
            setActiveSlot={setActiveSlot}
            allowSubmitting={allowSubmitting}
          />

          <LoadoutSummeryCard
            gunName={gunName}
            selectedAttachments={selectedAttachments}
            allowSubmitting={allowSubmitting}
          />
        </form>
      )}

      <ReviewLoadoutModel
        isOpen={reviewLoadoutModel}
        onClose={() => setReviewLoadoutModel(false)}
        gunName={gunName}
        selectedAttachments={selectedAttachments}
        usability={usability}
        setUsability={setUsability}
        onSubmit={handleSubmitLoadout}
      />
    </div>
  );
}
