"use client";
// import DarkModeSwitch from "./DarkModeSwitch";
// import { clearPreviousUser } from "../../instant/queries";
import Image from "next/image";
import darkBrandLogo from "@/assets/logo/brand-logo-dark.svg";
// import lightBrandLogo from "@/assets/logo/brand-logo-light.svg";
// import BellIcon from "@/assets/icon/Bell.svg";
import { useUserContext } from "@/app/context/UserContext";
// import { useSystemTheme } from "@/helpers/hooks";
import ProfileDropdown from "../Dropdowns/ProfileDropdown";
import Link from "next/link";
import LanguageDropdown from "../Dropdowns/LanguageDropdown";

export default function PrivateNavbar({}) {
  const { user } = useUserContext();
  // const theme = useSystemTheme();

  return (
    <nav className="flex justify-between items-center  py-[11px] px-4 lg:py-[18.5px] lg:px-15 shadow-lg max-w-[120rem] mx-auto">
      <Link href="/">
        <Image
          src={darkBrandLogo}
          alt="brand-logo"
          className="lg:h-[44px] lg:w-[114px] h-[30px] w-[78px] "
        />
      </Link>
      {user && (
        <div className="flex items-center">
          {/* <button
            type="button"
            className="relative mr-3 h-[30px] w-[30px] flex justify-center items-center rounded-full hover:text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-hidden"
          >
            <Image src={BellIcon} alt="icon" className="h-[25px] w-[25px]" />
          </button> */}
          <LanguageDropdown />
          <ProfileDropdown />
        </div>
      )}
    </nav>
  );
}
