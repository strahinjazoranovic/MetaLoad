import Navbar from "../../ui/navbar";
import ManageOverview from "../../components/ui/admin/manageOverview";
import UserType from "../../components/checks/userTypeCheck";

export default function manageOverviewPage() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <ManageOverview />
      </div>
    </UserType>
  );
}
