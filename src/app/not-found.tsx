import Link from "next/link";
import { Button } from "./ui/button";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-9xl font-extrabold text-amber-400">404</h1>

        <h1 className="text-3xl font-extrabold text-white">
          Page could not be found
        </h1>

        <Button asChild>
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </main>
  );
}
