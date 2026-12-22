import { Button } from "../../../ui/button";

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

interface SelectedAttachment {
  type: string;
  id: string;
  name: string;
}

interface LoadoutMobileCardProps {
  attachments: AttachmentsBySlot;
  attachmentTypes: AttachmentType[];
  selectedAttachments: SelectedAttachment[];
  form: FormState;
  setActiveSlot: (slot: string) => void;
  allowSubmitting: boolean;
}

export default function LoadoutMobileCard({
  attachments,
  attachmentTypes,
  selectedAttachments,
  form,
  setActiveSlot,
  allowSubmitting,
}: LoadoutMobileCardProps) {
  return (
    <div className="backdrop-blur-2xl bg-black/70 border border-white/20 p-6 mt-3 rounded-xl z-10 w-full flex flex-col lg:hidden">
      <h2 className="text-2xl font-extrabold mb-4">
        Create your <span className="text-amber-400">loadout</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {attachmentTypes.map((type) => {
          const selectedId = form[type.name]?.[0]?.name;

          const selectedAttachment = attachments[type.name]?.find(
            (attachment) => String(attachment.id) === selectedId,
          );

          return (
            <div
              key={type.id}
              className="rounded-lg border border-white/20 bg-black/50 p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-bold text-white">{type.name}</h3>

                {selectedAttachment ? (
                  <span className="text-xs text-green-400">Selected</span>
                ) : (
                  <span className="text-xs text-gray-400">Not selected</span>
                )}
              </div>

              <p className="text-sm text-amber-400">
                {selectedAttachment?.name ?? "No attachment selected"}
              </p>

              <button
                type="button"
                onClick={() => setActiveSlot(type.name)}
                className="mt-3 w-full rounded-md bg-white/10 border border-white/20 hover:border-amber-400 p-2 hover:cursor-pointer text-sm transition"
              >
                {selectedAttachment ? "Change attachment" : "Choose attachment"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-5 border-t border-white/20 pt-4 flex justify-between">
        <span className="text-gray-300">Attachments selected</span>

        <span className="font-bold text-amber-400">
          {selectedAttachments.length} / 5
        </span>
      </div>
      <Button
        type="submit"
        className="w-full mt-3 text-zinc-900"
        disabled={!allowSubmitting}
      >
        {!allowSubmitting
          ? "You are not allowed to proceed"
          : "Proceed with your loadout"}
      </Button>
    </div>
  );
}
