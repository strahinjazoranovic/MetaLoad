import Navbar from "../../../ui/navbar";
import CreateGunCard from "../../../components/ui/admin/createGunCard";
import UserType from "../../../components/checks/userTypeCheck";

export default function CreateGun() {
  return (
    <UserType>
      <div className="relative z-10 min-h-screen w-full">
        <Navbar />
        <CreateGunCard />
      </div>
    </UserType>
  );
}
