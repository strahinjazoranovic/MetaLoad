import Navbar from "../../../ui/navbar";
import ManageAttachmentTable from "../../../components/ui/admin/manageAttachmentsTable";
import UserType from "../../../components/checks/userTypeCheck";

export default function ManageAttachmentsPage() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <ManageAttachmentTable />
      </div>
    </UserType>
  );
}
