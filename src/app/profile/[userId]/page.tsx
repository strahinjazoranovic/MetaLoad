import Navbar from "../../ui/navbar";
import ProfileCard from "../../components/ui/user/profileCard";
import ProfileLoadoutCard from "@/app/components/ui/user/profileLoadoutCard";

export default function ProfilePage() {
  return (
    <>
      <Navbar />
      <ProfileCard />
      <ProfileLoadoutCard />
    </>
  );
}
