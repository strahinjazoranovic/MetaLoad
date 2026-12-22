"use client";
import { Button } from "../../../ui/button";
import { useRouter } from "next/navigation";

export default function AccountNotAllowedCard() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="backdrop-blur-2xl bg-black/60 rounded-lg z-0 p-3 w-full sm:w-2/4 sm:p-6">
        <h1 className=" text-center mb-3 z-10 font-extrabold text-6xl sm:text-8xl text-amber-400">
          403
        </h1>
        <h1 className="text-center mb-3 z-10 text-xl">
          You do not have the permission to enter this page
        </h1>
        <Button className="w-full" onClick={() => router.back()}>
          Go back
        </Button>
      </div>
    </div>
  );
}
