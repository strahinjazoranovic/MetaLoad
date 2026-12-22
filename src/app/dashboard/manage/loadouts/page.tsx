import Navbar from "../../../ui/navbar";
import ManageLoadoutsTable from "../../../components/ui/admin/manageLoadoutsTable";
import UserType from "../../../components/checks/userTypeCheck";

export default function ManageLoadoutsPage() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <ManageLoadoutsTable />
      </div>
    </UserType>
  );
}
