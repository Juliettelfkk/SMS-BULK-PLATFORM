import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ClickOutside from "../ui/ClickOutside";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@nextui-org/react";
import { useLogout } from "@/hooks/useLogout";
import { User, User2 } from "lucide-react";

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
    const { user } = useAuth();
    const handleLogout = useLogout();

  return (
      <Link
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-4"
        href="#"
      >
        <span className="hidden text-right lg:block">
          <span className="block text-sm font-medium  text-black dark:text-white">
          {user?.name}
          </span>
          <span className="block text-xs">{user?.role?.name}</span>
        </span>
        <User2 color="black" size={40} strokeWidth={2} />
      </Link>
  );
};

export default DropdownUser;
