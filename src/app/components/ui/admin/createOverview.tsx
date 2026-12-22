import { Button } from "../../../ui/button";
import BreadCrumbs from "./breadCrumbs";
import Link from "next/link";

export default function CreateOverviewPage() {
  return (
    <div className="min-h-screen w-full">
      <main className="mx-auto w-full max-w-5xl pt-20 px-6 sm:pt-20 sm:pb-25 lg:px-0">
        <BreadCrumbs
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Create" },
          ]}
        />
        <h1 className="font-extrabold text-3xl sm:text-4xl lg:text-5xl">
          Create new <span className="text-amber-400">things</span>
        </h1>
        <div className="grid grid-cols-1 mt-3 items-center gap-4 md:grid-cols-2">
          <div className="w-full bg-black/60 backdrop-blur-2xl p-6 rounded-xl">
            <h1 className="font-extrabold mb-3  text-xl sm:text-2xl">
              Upload new <span className="text-amber-400">guns</span>
            </h1>
            <Link className="w-full" href="/dashboard/create/guns">
              <Button className="w-full">Create new guns</Button>
            </Link>
          </div>
          <div className="w-full bg-black/60 backdrop-blur-2xl p-6 rounded-xl">
            <h1 className="font-extrabold mb-3 text-xl sm:text-2xl">
              Upload new <span className="text-amber-400">attachments</span>
            </h1>
            <Link href="/dashboard/create/attachments" className="w-full">
              <Button className="w-full">Create new attachments</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
