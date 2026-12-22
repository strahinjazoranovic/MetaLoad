import Navbar from "../../../ui/navbar";
import ManageGunsTable from "../../../components/ui/admin/manageGunsTable";
import UserType from "../../../components/checks/userTypeCheck";

export default function ManageGunsPage() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <ManageGunsTable />
      </div>
    </UserType>
  );
}
