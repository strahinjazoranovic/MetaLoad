import Navbar from "../../ui/navbar";
import CreateOverviewPage from "../../components/ui/admin/createOverview";
import UserType from "../../components/checks/userTypeCheck";

export default function createOverviewPage() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <CreateOverviewPage />
      </div>
    </UserType>
  );
}
