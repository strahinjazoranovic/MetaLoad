import { Button } from "../../../ui/button";

interface Attachments {
  id: number;
  name: string;
  type: string;
}

interface LoadoutEditModalProps {
  handleUpdate: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  attachments: Attachments[];
  editAttachments: Attachments[];
  handleAttachmentChange: (index: number, newAttachmentId: number) => void;
  handleAttachmentTypeChange: (index: number, newType: string) => void;
  editUsability: number;
  setEditUsability: React.Dispatch<React.SetStateAction<number>>;
  updating: boolean;
  editId: number | null;
  setEdit: React.Dispatch<React.SetStateAction<boolean>>;
  setEditId: React.Dispatch<React.SetStateAction<number | null>>;
  setEditAttachments: React.Dispatch<React.SetStateAction<Attachments[]>>;
}

export default function LoadoutEditModal({
  handleUpdate,
  attachments,
  editAttachments,
  handleAttachmentChange,
  handleAttachmentTypeChange,
  editUsability,
  setEditUsability,
  updating,
  editId,
  setEdit,
  setEditId,
  setEditAttachments,
}: LoadoutEditModalProps) {
  // Define the number of attachments that is required to save an edit
  const requiredAttachments = 5;

  // All attachment types, including currently unequipped ones.
  const availableTypes = Array.from(new Set(attachments.map((a) => a.type)));

  const addAttachment = () => {
    if (editAttachments.length >= requiredAttachments) return;

    const usedTypes = editAttachments.map((a) => a.type);
    const nextType = availableTypes.find((type) => !usedTypes.includes(type));

    if (!nextType) return;

    const firstAttachment = attachments.find((a) => a.type === nextType);
    if (!firstAttachment) return;

    setEditAttachments((prev) => [...prev, firstAttachment]);
  };

  const removeAttachment = (index: number) => {
    setEditAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTypeChange = (index: number, newType: string) => {
    const firstAttachment = attachments.find((a) => a.type === newType);
    if (!firstAttachment) return;

    handleAttachmentTypeChange(index, newType);
    handleAttachmentChange(index, firstAttachment.id);
  };

  return (
    <div
      className={`${
        editId !== null ? "flex" : "hidden"
      } fixed inset-0 z-50 items-center justify-center bg-black/50 backdrop-blur-sm px-3 sm:px-4 py-4`}
    >
      <form onSubmit={handleUpdate} className="flex w-full justify-center">
        <div className="bg-black/80 backdrop-blur-2xl rounded-xl shadow-2xl flex flex-col items-center w-full max-w-md p-4 sm:p-6 max-h-[90dvh] overflow-y-auto overscroll-contain">
          <div className="w-full flex flex-row justify-between items-center">
            <h1 className="text-xl sm:text-2xl font-bold mb-2 text-center">
              Edit loadout
            </h1>
            <p className="text-sm text-gray-400">
              {editAttachments.length}/{requiredAttachments} attachments
              equipped
            </p>
          </div>

          <div className="w-full flex flex-col gap-3">
            {editAttachments.map((attachment, index) => {
              const availableAttachments = attachments.filter(
                (a) => a.type === attachment.type,
              );

              const availableTypesForSlot = availableTypes.filter(
                (type) =>
                  type === attachment.type ||
                  !editAttachments.some(
                    (a, i) => i !== index && a.type === type,
                  ),
              );

              return (
                <div
                  key={index}
                  className="flex flex-col gap-3 p-3 sm:p-4 bg-neutral-800 rounded-lg shadow-lg"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Attachment {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      disabled={updating}
                      className="text-red-400 hover:text-red-300 text-sm font-bold disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Attachment type */}
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-green-500 text-sm">
                      Attachment type
                    </label>

                    <select
                      value={attachment.type}
                      onChange={(e) => handleTypeChange(index, e.target.value)}
                      disabled={updating}
                      className="w-full bg-neutral-700 text-white rounded-lg p-2.5 border border-neutral-600"
                    >
                      {availableTypesForSlot.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Attachment */}
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-gray-300 text-sm">
                      Attachment
                    </label>

                    <select
                      value={attachment.id}
                      onChange={(e) =>
                        handleAttachmentChange(index, Number(e.target.value))
                      }
                      disabled={updating}
                      className="w-full bg-neutral-700 text-white rounded-lg p-2.5 border border-neutral-600"
                    >
                      {availableAttachments.map((available) => (
                        <option key={available.id} value={available.id}>
                          {available.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add attachment */}
          {editAttachments.length < requiredAttachments && (
            <button
              type="button"
              onClick={addAttachment}
              disabled={updating}
              className="w-full mt-3 p-3 rounded-lg border border-dashed border-green-500 text-green-400 hover:bg-green-500/10 transition disabled:opacity-50"
            >
              + Add attachment
            </button>
          )}

          {/* Usability slider */}
          <div className="w-full mt-5 flex items-center gap-3 sm:gap-5">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={editUsability}
              onChange={(e) => setEditUsability(Number(e.target.value))}
              disabled={updating}
              style={{
                background: `linear-gradient(to right, #fbbf24 ${
                  ((editUsability - 1) / 9) * 100
                }%, #52525b ${((editUsability - 1) / 9) * 100}%)`,
              }}
              className="slider w-full min-w-0 cursor-pointer"
            />

            <span className="text-xl sm:text-2xl font-bold text-amber-400 min-w-12 text-right">
              {editUsability}
              <span className="text-sm text-gray-400">/10</span>
            </span>
          </div>

          {/* Action buttons */}
          <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mt-5">
            <Button
              type="submit"
              className="w-full sm:flex-1"
              variant="confirm"
              disabled={
                updating ||
                editId === null ||
                editAttachments.length !== requiredAttachments
              }
            >
              {updating ? "Saving changes..." : "Save changes"}
            </Button>

            <Button
              type="button"
              className="w-full sm:flex-1"
              variant="destructive"
              disabled={updating}
              onClick={() => {
                setEdit(false);
                setEditId(null);
              }}
            >
              Cancel edit
            </Button>
          </div>

          {editAttachments.length !== requiredAttachments && (
            <p className="text-amber-400 text-xs mt-3 text-center">
              You must equip exactly 5 attachments before saving.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
