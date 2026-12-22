import Navbar from "../ui/navbar";
import LoadoutCard from "../components/ui/user/loadoutCard";

export default function LoadoutsPage() {
  return (
    <div className="pt-20 p-6 flex flex-col items-center pb-25">
      <Navbar />

      <main className="w-full max-w-5xl relative z-10">
        <LoadoutCard />
      </main>
    </div>
  );
}
