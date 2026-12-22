"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import ManageTable from "../table/manageTable";
import LoadoutEditModal from "../modals/loadoutEditModal";
import DeleteModal from "../modals/deleteModal";
import { Button } from "../../../ui/button";

interface Loadouts {
  id: number;
  gun_name: string;
  game_name: string;
  username: string;
  created_at: Date;
  tier: string;
  usability: number;
  attachments: Attachments[];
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

export default function ManageGunsTable() {
  const [loadouts, setLoadouts] = useState<Loadouts[]>([]);
  const [attachments, setAttachments] = useState<Attachments[]>([]);
  const [attachmentTypes, setAttachmentType] = useState<attachment_types[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit states
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editUsability, setEditUsability] = useState(1);
  const [editAttachments, setEditAttachments] = useState<Attachments[]>([]);

  // Delete states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const columns = [
    {
      header: "Gunname",
      accessor: "gun_name",
    },
    {
      header: "Game",
      accessor: "game_name",
    },
    {
      header: "Username",
      accessor: "username",
    },
    {
      header: "Usability",
      accessor: "usability",
    },
    {
      header: "Created at",
      accessor: "created_at",
      render: (loadout: Loadouts) =>
        new Date(loadout.created_at).toLocaleDateString(),
    },
  ] satisfies import("../table/manageTable").Column<Loadouts>[];

  useEffect(() => {
    const fetchObjects = async () => {
      try {
        // Use promise.all to bundle all 3 fetch requests into 1
        const [responseLoad, responseAttach, responseAttachType] =
          await Promise.all([
            fetch("/api/fetch/loadouts"),
            fetch("/api/fetch/attachments"),
            fetch("/api/fetch/attachments/type"),
          ]);

        // If the response is not ok show this message
        if (!responseLoad.ok || !responseAttach.ok || !responseAttachType.ok) {
          toast.error("Failed to fetch data");
          return;
        }

        // Define all results to their responses
        const [resultLoad, resultAttach, resultAttachType] = await Promise.all([
          responseLoad.json(),
          responseAttach.json(),
          responseAttachType.json(),
        ]);

        // Set all the object to their correct response
        setLoadouts(resultLoad);
        setAttachments(resultAttach);
        setAttachmentType(resultAttachType);
      } catch {
        toast.error("Error fetching loadouts");
      } finally {
        setLoading(false);
      }
    };

    fetchObjects();
  }, []);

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

  // Delete handler
  const handleDelete = async (id: number) => {
    setDeleting(true);

    try {
      const res = await fetch("/api/delete/loadouts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        toast.error("Delete failed");
        return;
      }

      setLoadouts((prev) => prev.filter((l) => l.id !== id));

      setShowDeleteModal(false);
      setDeleteId(null);
      setEditId(null);

      toast.success("Gun deleted successfully");
    } catch {
      toast.error("Failed to delete loadout");
    } finally {
      setDeleting(false);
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

  // Define editCard style
  const editCard =
    "bg-black/80 backdrop-blur-2xl rounded-xl shadow-2xl flex flex-col items-center w-full max-w-md p-4 sm:p-6";

  return (
    <>
      <ManageTable
        data={loadouts}
        title="Loadouts"
        columns={columns}
        loading={loading}
        onEdit={(loadout) => {
          setEditId(loadout.id);
          setEditUsability(loadout.usability);
          setEditAttachments(loadout.attachments);
          setEdit(true);
        }}
        onDelete={(loadout) => {
          setShowDeleteModal(true);
          setDeleteId(loadout.id);
        }}
        emptyMessage="No loadouts found."
      />

      {edit && editId !== null && (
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
        />
      )}

      {showDeleteModal && (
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
      )}
    </>
  );
}
