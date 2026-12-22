import Navbar from "../../../ui/navbar";
import CreateAttachmentCard from "../../../components/ui/admin/createAttachmentCard";
import UserType from "../../../components/checks/userTypeCheck";

export default function CreateAttachments() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <CreateAttachmentCard />
      </div>
    </UserType>
  );
}
