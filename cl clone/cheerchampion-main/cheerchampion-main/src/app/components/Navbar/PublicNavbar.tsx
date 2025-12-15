"use client";
// import DarkModeSwitch from "./DarkModeSwitch";
// import { clearPreviousUser } from "../../instant/queries";
// import { useUserContext } from "../../context/UserContext";
// import { useInstantDB } from "@/app/context/InstantProvider";
// import { useRouter } from "next/navigation";
// import axios from "axios";
import Image from "next/image";
import lightBrandLogo from "@/assets/logo/brand-logo-light.svg";
import darkBrandLogo from "@/assets/logo/brand-logo-dark.svg";
// import BellIcon from "@/assets/icon/Bell.svg";
import { useUserContext } from "@/app/context/UserContext";
import { useRouter, usePathname } from "next/navigation";
// import { useSystemTheme } from "@/helpers/hooks";
import Link from "next/link";
import ProfileDropdown from "../Dropdowns/ProfileDropdown";
import { useEffect, useState } from "react";
import LanguageDropdown from "../Dropdowns/LanguageDropdown";
import { useTranslation } from "react-i18next";

export default function PublicNavbar({ isLight = false, className = "" }) {
  const router = useRouter();
  const { user } = useUserContext();
  // const theme = useSystemTheme();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const { t } = useTranslation();
  const isLoginPage = pathname.includes("login");

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null; // Prevents hydration error

  return (
    <nav
      className={`flex justify-between items-center py-[11px] px-4 lg:px-15 w-full max-w-[120rem] mx-auto ${isLoginPage ? "bg-white/20" : ""} ${className}`}
    >
      <Link href="/">
        <Image
          src={isLight ? lightBrandLogo : darkBrandLogo}
          alt="brand-logo"
          className="lg:h-[44px] lg:w-[114px] h-[30px] w-[78px] "
        />
      </Link>
      {user ? (
        <div className="flex items-center">
          {/* <button
            type="button"
            className="relative mr-3 h-[30px] w-[30px] flex justify-center items-center rounded-full hover:text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-hidden"
          >
            <Image src={BellIcon} alt="icon" className="h-[25px] w-[25px] " />
          </button> */}
          <LanguageDropdown />
          <ProfileDropdown />
        </div>
      ) : (
        <div className="flex items-center gap-2 lg:gap-4">
        <Link
          href="/privacy-policy"
          className="text-secondary-dark text-xs lg:text-sm font-libre font-medium italic hover:text-secondary underline"
        >
          {t("footer.privacyPolicy")}
        </Link>
        <Link
          href="/terms-of-service"
          className="text-secondary-dark text-xs lg:text-sm font-libre font-medium italic hover:text-secondary underline"
        >
          {t("footer.termsAndConditions")}
        </Link>
        <Link
          href="/how-it-works"
          className="text-secondary-dark text-xs lg:text-sm font-libre font-medium italic hover:text-secondary underline"
        >
          {t("footer.howItWorks")}
        </Link>
        {!isLoginPage && (
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              router.push("/login");
            }}
            className="text-secondary-dark text-sm font-libre font-medium italic underline"
          >
            {t("general.login")}
          </Link>)}
      </div>)}
    </nav>
  );
}
