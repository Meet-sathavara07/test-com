"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import ShareIcon from "@/assets/icon/share-icon.svg";
import DeleteIcon from "@/assets/icon/delete.png";
import DropdownMenuIcon from "@/assets/icon/dropdown-menu.png";
import { deleteKudo } from "@/app/models/kudoPostModel";
import toast from "react-hot-toast";
import { useUserContext } from "@/app/context/UserContext";
import { useTranslation } from "react-i18next";
import KudoDeleteConfirmModal from "../Modals/KudoDeleteConfirmModal";
import SocialSharePopover from "../Popover/SocialShare";

interface KudoDropdownProps {
  kudoID: string;
  onDeleteSuccess?: (kudoID:string) => void; // Optional callback for delete success
  title: string;
}

const KudoDropdown: React.FC<KudoDropdownProps> = ({
  kudoID,
  onDeleteSuccess,
  title,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<any>(null);
  const [isLoading, setLoading] = useState(false);
  const { user } = useUserContext();
  const { t } = useTranslation();
  const [isKudoDeleteOpen, setKudoDeleteOpen] = useState(false);
  const popoverRef = useRef<HTMLLIElement>(null);
  const [isPopoverOpen, setPopoverOpen] = useState(false);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const deleteKudoHandler = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const message = await deleteKudo(kudoID);
      setKudoDeleteOpen(false);
      setDropdownOpen(false);
      if (onDeleteSuccess) {
        onDeleteSuccess(kudoID);
      }
      toast.success(message);
    } catch (error: any) {
      toast.error(error?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const onDeleteKudoCancel = () => {
    setKudoDeleteOpen(false);
  };

  const onShareOnSocial = () => {
     setPopoverOpen(false);
        setDropdownOpen(false);
  }
  return (
    <>
      <KudoDeleteConfirmModal
        isOpen={isKudoDeleteOpen}
        onClose={onDeleteKudoCancel}
        onConfirm={deleteKudoHandler}
        isLoading={isLoading}
      />
      <div className="relative" ref={dropdownRef}>
        <button
          className="rounded-full font-semibold font-libre text-xs btn p-1"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <Image
            src={DropdownMenuIcon}
            alt="DropdownMenuIcon"
            className="h-[14px] w-[14px] min-w-14px lg:h-[18px] lg:w-[18px] lg:min-w-[18px]"
          />
        </button>
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-36 lg:w-48 bg-white rounded-md shadow-lg z-100">
            <ul className="py-1">
              <li ref={popoverRef} className="relative">
                <button
                  className="flex items-center rounded-full btn p-2 w-full"
                  onClick={() => {
                    // setDropdownOpen(false);
                    setPopoverOpen(!isPopoverOpen);
                  }}
                >
                  <Image
                    src={ShareIcon}
                    alt="ShareIcon"
                    className="h-[14px] w-[14px] lg:h-[18px] lg:w-[18px] mr-2"
                  />
                  <span className="font-semibold font-libre text-xs ">
                    {t("kudoDropdown.share")}
                  </span>
                </button>

                <SocialSharePopover
                  title={title}
                  URL={`${process.env.NEXT_PUBLIC_BASE_URL}/feeds/${kudoID}`}
                  open={isPopoverOpen}
                  onShareOnSocial={onShareOnSocial}
                />
              </li>
              <li>
                <button
                  className="flex items-center justify-start rounded-full btn p-2 w-full"
                  onClick={() => {
                    setDropdownOpen(false);
                    setKudoDeleteOpen(true);
                  }}
                >
                  <Image
                    src={DeleteIcon}
                    alt="DeleteIcon"
                    className="h-[14px] w-[14px] lg:h-[18px] lg:w-[18px] mr-2"
                  />
                  <span className="font-semibold font-libre text-xs ">
                    {t("kudoDropdown.delete")}
                  </span>
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default KudoDropdown;
