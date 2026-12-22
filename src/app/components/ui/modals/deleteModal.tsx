"use client";

import { Button } from "../../../ui/button";
import { toast } from "sonner";
import { useState } from "react";

interface DeleteModalProps {
  type: "loadouts" | "attachments" | "guns";
  deleteId: number | null;
  setDeleteId: React.Dispatch<React.SetStateAction<number | null>>;
  showDeleteModal: boolean;
  setShowDeleteModal: React.Dispatch<React.SetStateAction<boolean>>;
  onDeleteSuccess: (id: number) => void;
}

export default function DeleteModal({
  type,
  deleteId,
  setDeleteId,
  showDeleteModal,
  setShowDeleteModal,
  onDeleteSuccess,
}: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  if (!showDeleteModal || deleteId === null) return null;

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const res = await fetch(`/api/delete/${type}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: deleteId }),
      });

      if (!res.ok) {
        toast.error(`Failed to delete ${type}: ${res.status}`);
        return;
      }

      onDeleteSuccess(deleteId);

      setShowDeleteModal(false);
      setDeleteId(null);

      toast.success(
        `${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully`,
      );
    } catch {
      toast.error(`Failed to delete ${type}`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm px-2">
      <div className="bg-black/80 backdrop-blur-2xl rounded-xl shadow-2xl flex flex-col items-center w-full max-w-md p-4 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-4 text-center">
          Delete {type.slice(0, -1)}
        </h2>

        <div className="mb-4 text-center text-sm sm:text-base">
          Are you sure you want to delete this {type.slice(0, -1)}?
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 w-full">
          <Button
            type="button"
            variant="confirm"
            className="w-full"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? "Deleting..." : `Delete ${type.slice(0, -1)}`}
          </Button>

          <Button
            type="button"
            variant="destructive"
            className="w-full"
            disabled={deleting}
            onClick={() => {
              setShowDeleteModal(false);
              setDeleteId(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
