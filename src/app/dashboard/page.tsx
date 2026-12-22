import { Button } from "../ui/button";
import Navbar from "../ui/navbar";
import Link from "next/link";
import ShowAmountsCard from "../components/ui/admin/showAmountsCard";
import AdminGreet from "../components/ui/admin/adminGreet";
import UserType from "../components/checks/userTypeCheck";

export default function Dashboard() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />

        <main className="mx-auto w-full max-w-5xl px-6 pt-20 pb-16 lg:px-0">
          <AdminGreet />

          <div className="mt-6">
            <ShowAmountsCard />
          </div>

          <div className="mt-6 flex w-full flex-col gap-4 sm:flex-row">
            <Link className="w-full" href="/dashboard/create">
              <Button className="w-full">Create</Button>
            </Link>

            <Link className="w-full" href="/dashboard/manage">
              <Button className="w-full">Manage</Button>
            </Link>
          </div>
        </main>
      </div>
    </UserType>
  );
}
