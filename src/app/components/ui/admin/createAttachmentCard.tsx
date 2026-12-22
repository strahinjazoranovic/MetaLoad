"use client";
import BreadCrumbs from "./breadCrumbs";
import React, { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import { toast } from "sonner";

// Define attachmentTypes
interface AttachmentTypes {
  id: number;
  name: string;
}

export default function CreateAttachmentCard() {
  const [attachmentForm, setAttachmentForm] = useState({
    name: "",
    type_id: "",
  });
  const [attachmentTypes, setAttachmentTypes] = useState<AttachmentTypes[]>([]);
  const inputStyle =
    "p-2 rounded w-full text-black bg-white border-2 border-gray-300 focus:outline-none focus:ring-amber-300 focus:ring-2 focus:ring-amber-300 transition";

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const typeFetch = await fetch("/api/fetch/attachments/type");
        const typeRes = await typeFetch.json();
        setAttachmentTypes(typeRes);
      } catch {
        toast.error("Error fetching Types");
      }
    };

    fetchTypes();
  }, []);

  async function handleAttachmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/create/attachment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attachmentForm),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Attachment created!");
        setAttachmentForm({ name: "", type_id: "" });
      } else {
        toast.error("Error: " + data.error);
      }
    } catch {
      toast.error("Something went wrong");
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl pt-20 p-6 lg:px-0">
      <BreadCrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Create", href: "/dashboard/create" },
          { label: "Attachments" },
        ]}
      />
      <h1 className="font-extrabold text-2xl sm:text-3xl md:text-4xl">
        Create <span className="text-amber-400">attachments</span>
      </h1>
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-lg p-6 mt-3 rounded-lg w-full">
        <form onSubmit={handleAttachmentSubmit} className="flex flex-col gap-3">
          <input
            placeholder="Attachment name"
            value={attachmentForm.name}
            onChange={(e) =>
              setAttachmentForm((f) => ({ ...f, name: e.target.value }))
            }
            className={inputStyle}
            required
          />
          <select
            value={attachmentForm.type_id}
            onChange={(e) =>
              setAttachmentForm((f) => ({ ...f, type_id: e.target.value }))
            }
            className={inputStyle}
            required
          >
            <option value="">Select type</option>
            {attachmentTypes.map((attachmentType) => (
              <option key={attachmentType.id} value={attachmentType.id}>
                {attachmentType.name}
              </option>
            ))}
          </select>
          <Button type="submit" className="w-full">
            Create attachment
          </Button>
        </form>
      </div>
    </div>
  );
}
