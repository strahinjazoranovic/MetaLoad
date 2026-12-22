"use client";
import React from "react";
import { Button } from "../../../ui/button";

interface SelectedAttachment {
  type: string;
  id: string;
  name: string;
}

interface ReviewLoadoutModelProps {
  isOpen: boolean;
  onClose: () => void;
  gunName: string;
  selectedAttachments: SelectedAttachment[];
  usability: number;
  setUsability: (value: number) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export default function ReviewLoadoutModel({
  isOpen,
  onClose,
  gunName,
  selectedAttachments,
  usability,
  setUsability,
  onSubmit,
}: ReviewLoadoutModelProps) {
  if (!isOpen) return null;

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black/80">
        <div className="w-[90%] max-w-xl rounded-xl backdrop-blur-2xl bg-black/60 p-4 sm:p-6">
          <div className="flex flex-row justify-between">
            <h1 className="text-2xl font-black sm:text-3xl">
              Review your <span className="text-amber-400">loadout</span>
            </h1>
            <button
              type="button"
              onClick={onClose}
              className="text-white hover:text-amber-400 text-xl hover:cursor-pointer"
            >
              ✕
            </button>
          </div>
          <h1 className="mt-3">
            Selected gun: <span className="text-amber-400">{gunName}</span>
          </h1>
          <h1 className="mt-3">Selected attachments</h1>

          <div className="flex flex-col gap-2 mt-3 mb-2">
            {selectedAttachments.map((attachment) => (
              <div
                key={attachment.type}
                className="flex justify-between items-center rounded-md bg-white/10 border border-white/20 p-3"
              >
                <span className="text-gray-400">{attachment.type}</span>

                <span className="font-medium text-white">
                  {attachment.name}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <h1 className="text-xl font-semibold mb-3 text-white">
              Rate the usability
            </h1>

            <div className="flex items-center gap-5">
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={usability}
                onChange={(e) => setUsability(Number(e.target.value))}
                style={{
                  background: `linear-gradient(
                    to right,
                    #fbbf24 0%,
                    #fbbf24 ${((usability - 1) / 9) * 100}%,
                    #4b5563 ${((usability - 1) / 9) * 100}%,
                    #4b5563 100%
                    )`,
                }}
                className="slider w-full cursor-pointer"
              />

              <span className="text-2xl font-bold text-amber-400 min-w-12 text-right">
                {usability}
                <span className="text-sm text-gray-400">/10</span>
              </span>
            </div>

            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>Very difficult</span>
              <span>Very easy</span>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-3 text-zinc-900"
            disabled={usability < 1 || usability > 10}
          >
            Submit your loadout
          </Button>
        </div>
      </div>
    </form>
  );
}
