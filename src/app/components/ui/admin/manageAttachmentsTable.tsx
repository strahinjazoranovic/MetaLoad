"use client";
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import ManageTable from "../table/manageTable";
import DeleteModal from "../modals/deleteModal";
import { Button } from "../../../ui/button";

interface Attachments {
  id: number;
  name: string;
  type: string;
}

interface typeAttachments {
  id: number;
  name: string;
}

export default function ManageAttachmentsTable() {
  const [attachments, setAttachments] = useState<Attachments[]>([]);
  const [typeAttachments, setTypeAttachments] = useState<typeAttachments[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Edit states
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState("");
  const [editTypeId, setEditTypeId] = useState<number | null>(null);

  // Delete states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const columns = [
    {
      header: "Name",
      accessor: "name",
    },
    {
      header: "Type",
      accessor: "type",
    },
  ] satisfies import("../table/manageTable").Column<Attachments>[];

  useEffect(() => {
    const fetchObjects = async () => {
      try {
        // Fetch routes for fetching attachments and also attachmentTypes
        const responseAttachments = await fetch("/api/fetch/attachments");
        const responseTypeAttachments = await fetch(
          "/api/fetch/attachments/type",
        );

        // If the response is not ok throw this error
        if (!responseAttachments.ok) {
          toast.error("Failed to fetch attachments");
          return;
        }

        // If the response for types is not ok throw this error
        if (!responseTypeAttachments.ok) {
          toast.error("Failed to fetch attachments type");
          return;
        }

        // If the respone was ok set the result to the response json for both
        const resultAttachments = await responseAttachments.json();
        const resultTypeAttachments = await responseTypeAttachments.json();

        // Set both objects to the result
        setAttachments(resultAttachments);
        setTypeAttachments(resultTypeAttachments);
      } catch {
        toast.error("Error fetching attachments");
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
      const res = await fetch("/api/update/attachments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId,
          name: editName,
          type_id: editTypeId,
        }),
      });

      // If the response failed show an error message
      if (!res.ok) {
        toast.error("Update failed");
        return;
      }

      const data = await res.json();

      setAttachments((prev) =>
        prev.map((attachment) =>
          attachment.id === editId
            ? {
                ...data,
                type:
                  typeAttachments.find((t) => t.id === Number(data.type_id))
                    ?.name ?? "",
              }
            : attachment,
        ),
      );

      setEditId(null);
      setEditName("");
      setEdit(false);

      toast.success("Attachment updated");
    } catch {
      toast.error("Failed to update attachment");
    } finally {
      setUpdating(false);
    }
  };

  // Delete handler
  const handleDelete = async (id: number) => {
    setDeleting(true);

    try {
      const res = await fetch("/api/delete/attachments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        toast.error("Delete failed");
        return;
      }

      setAttachments((prev) => prev.filter((a) => a.id !== id));

      setShowDeleteModal(false);
      setDeleteId(null);
      setEditId(null);

      toast.success("Attachment deleted successfully");
    } catch {
      toast.error("Failed to delete attachment");
    } finally {
      setDeleting(false);
    }
  };

  const editCard =
    "bg-black/80 backdrop-blur-2xl rounded-xl shadow-2xl flex flex-col items-center w-full max-w-md p-4 sm:p-6";

  return (
    <>
      <ManageTable
        data={attachments}
        title="Attachments"
        columns={columns}
        loading={loading}
        onEdit={(attachment) => {
          const typeAttachment = typeAttachments.find(
            (type) => type.id === Number(attachment.type),
          );

          setEditId(attachment.id);
          setEditName(attachment.name);
          setEditType(typeAttachment?.name ?? "");
          setEditTypeId(typeAttachment?.id ?? null);
          setEdit(true);
        }}
        onDelete={(attachment) => {
          setShowDeleteModal(true);
          setDeleteId(attachment.id);
        }}
        emptyMessage="No attachments found."
      />

      {edit && editId !== null && (
        <form onSubmit={handleUpdate}>
          <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center z-50 backdrop-blur-md px-2">
            <div className={editCard}>
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-center">
                Edit attachment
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
                value={editTypeId ?? ""}
                onChange={(e) => {
                  setEditTypeId(Number(e.target.value));
                }}
                className="w-full mt-3 border rounded p-2"
                required
              >
                <option value="" disabled>
                  Select attachment type
                </option>

                {typeAttachments.map((typeAttachment) => (
                  <option key={typeAttachment.id} value={typeAttachment.id}>
                    {typeAttachment.name}
                  </option>
                ))}
              </select>
              <div className="w-full flex flex-row gap-2 justify-between mt-3">
                <Button
                  type="submit"
                  variant="confirm"
                  className="w-full"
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
                  variant="destructive"
                  className="w-full"
                  disabled={deleting}
                  onClick={() => {
                    setEdit(false);
                    setEditId(null);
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
          type="attachments"
          deleteId={deleteId}
          setDeleteId={setDeleteId}
          showDeleteModal={showDeleteModal}
          setShowDeleteModal={setShowDeleteModal}
          onDeleteSuccess={(id) => {
            setAttachments((prev) =>
              prev.filter((attachment) => attachment.id !== id),
            );
          }}
        />
      )}
    </>
  );
}
