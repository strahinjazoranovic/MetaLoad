import { Button } from "../../../ui/button";

interface SelectedAttachment {
  type: string;
  id: string;
  name: string;
}

interface LoadoutSummeryCardProps {
  gunName: string;
  selectedAttachments: SelectedAttachment[];
  allowSubmitting: boolean;
}

export default function LoadoutSummeryCard({
  gunName,
  selectedAttachments,
  allowSubmitting,
}: LoadoutSummeryCardProps) {
  return (
    <div className="fixed bottom-12 left-12 z-1000 w-md rounded-xl p-6 backdrop-blur-2xl bg-black/60 hidden lg:flex flex-col">
      <h1 className="text-2xl font-semibold">Build your loadout</h1>

      <div className="mt-3 flex justify-between items-center rounded-md bg-white/10 border border-white/20 p-2 backdrop-blur-xl">
        <h1>
          Selected Gun: <span className="text-amber-400">{gunName}</span>
        </h1>
      </div>

      <div className="mt-3">
        <h1 className="text-lg font-semibold text-amber-400">
          Selected attachments ({selectedAttachments.length}/5)
        </h1>

        <div className="flex flex-col gap-2 mt-3 mb-2">
          {selectedAttachments.length === 0 ? (
            <p className="text-sm text-gray-400">
              No attachments selected yet.
            </p>
          ) : (
            selectedAttachments.map((attachment) => (
              <div
                key={attachment.type}
                className="flex justify-between items-center rounded-md bg-white/10 border border-white/20 p-2 backdrop-blur-xl"
              >
                <span className="text-gray-400">{attachment.type}</span>

                <span className="font-medium text-white">
                  {attachment.name}
                </span>
              </div>
            ))
          )}
        </div>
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
