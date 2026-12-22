import Link from "next/link";
import { Button } from "../../../ui/button";

export default function AccountNotFoundCard() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="backdrop-blur-2xl bg-black/60 rounded-lg z-0 p-3 w-full sm:w-2/4 sm:p-6">
        <h1 className=" text-center mb-3 z-10 font-extrabold text-xl sm:text-3xl text-amber-400">
          Account could not be found.
        </h1>

        <h1 className="text-center mb-3 z-10">
          Log in or create an account to access this page
        </h1>

        <div className="flex flex-row gap-3 w-full">
          <Link href="/auth/login" className="flex-1">
            <Button className="w-full z-10">Log in</Button>
          </Link>

          <Link href="/auth/register" className="flex-1">
            <Button className="w-full bg-gray-400 z-10">Register</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
