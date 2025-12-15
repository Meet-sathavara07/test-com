"use client";
import moment from "moment";
import Image from "next/image";
import React, { useState } from "react";
import ProfilePlaceholderImage from "@/assets/defaultProfile.png";

// import StarIcon from "@/assets/icon/star-fill.svg";
import ExternalImage from "../ExternalImage";
import { useUserContext } from "@/app/context/UserContext";
import SocialShareModal from "../Modals/SocialShareModal";
import Link from "next/link";
// import { useInstantDB } from "@/app/context/InstantProvider";
import KudoDropdown from "../Dropdowns/KudoDropdown";
import { useTranslation } from "react-i18next";

export default function KudoCard({
  kudo,
  onDeleteSuccess,
}: any) {
  const { user } = useUserContext();
  // const db = useInstantDB();
  const { t } = useTranslation();
  // const query: any = {
  //   user_profile: {
  //     $: {
  //       where: { $users: user?.id },
  //     },
  //   },
  // };
  // const { data } = db.useQuery(query);

  // const currentUserProfile = data?.user_profile[0] || {
  //   $users: "",
  //   name: "user",
  // };
  const userProfile = kudo.$users[0] || {};

  const receivers = (receivers: any[]) => {
    const receiversArray = () => {
      return receivers.map((receiver) => receiver.$users[0]?.user_profile.name);
    };
    return receiversArray().join(", ");
  };

  const isCurrentUserSent = user?.id && user.id === kudo.$users[0]?.id;
  const isCurrentUserReceived = kudo.kudo_receiver.find(
    (receiver: any) => user?.id && receiver.$users[0]?.id === user.id
  );
  const profileImage = userProfile.user_profile?.$files?.url
    ? userProfile.user_profile?.$files.url
    : ProfilePlaceholderImage;

  const LinkComponent = ({ href, children, className }: any) => (
    <Link
      className={`text-sm text-600 font-bold font-comfortaa hover:text-400 ${className}`}
      href={href}
    >
      {children}
    </Link>
  );

  return (
    <div className="bg-white rounded-md shadow-lg p-5">
      <div className="flex items-center gap-1 mb-3 lg:mb-4">
        <Link
          href={`/profile/${userProfile.id}`}
          className={`flex rounded-full p-[2px] lg:p-1 overflow-hidden min-w-[34px] lg:min-w-[52px] ${
            isCurrentUserSent ? "bg-[#F0C047]" : "bg-[#FF9543]"
          }`}
        >
          <Image
            src={profileImage}
            alt="profile"
            width={48}
            height={48}
            className="h-[30px] w-[30px] min-w-[30px] lg:h-[48px] lg:w-[48px] lg:min-w-[48px] object-cover rounded-full "
            onError={(error) => console.log(error)}
          />
        </Link>
        <div className="flex justify-between items-start flex-grow-1">
          <div className="text-sm text-600 font-bold font-comfortaa">
            {isCurrentUserSent ? (
              <LinkComponent href={`/profile/${user?.id}`}>
                {t("kudoCard.you")}
              </LinkComponent>
            ) : (
              <LinkComponent href={`/profile/${userProfile.id}`}>
                {userProfile.user_profile?.name}
              </LinkComponent>
            )}
            <span className="text-sm text-200 font-bold font-comfortaa ml-1">
              {t("kudoCard.to")}
            </span>{" "}
            <br />
            <span className="text-200">
              {isCurrentUserReceived ? (
                <LinkComponent
                  className="text-200"
                  href={`/profile/${user?.id}`}
                >
                  {t("kudoCard.you")}
                </LinkComponent>
              ) : (
                kudo.kudo_receiver.map((receiver: any, index: number) => (
                  <LinkComponent
                    className="!text-200"
                    key={receiver.$users[0]?.id}
                    href={`/profile/${
                      receiver.$users[0]?.id ? receiver.$users[0]?.id : ""
                    }`}
                  >
                    {receiver.$users[0]?.user_profile.name
                      ? receiver.$users[0].user_profile.name
                      : "Unknown"}
                    {kudo.kudo_receiver.length - 1 === index ? "" : ", "}
                  </LinkComponent>
                ))
              )}
            </span>
          </div>
          {(isCurrentUserReceived || isCurrentUserSent) && (
            <KudoDropdown
              kudoID={kudo.id}
              onDeleteSuccess={onDeleteSuccess}
              title={`Check out ${
                userProfile.user_profile?.name
              }'s sent kudo to ${receivers(
                kudo.kudo_receiver
              )} on Cheer Champion!`}
            />
          )}
        </div>
      </div>
      {kudo.file_url && (
        <ExternalImage
          src={kudo.file_url}
          width={200}
          height={301}
          className="w-full h-[250] lg:h-[301] object-contain"
        />
      )}
      {/* <div>
        <textarea
          disabled
          value={kudo.kudo}
          className="w-full flex-grow-1 text-600  min-h-[100px]  max-h-[200px] text-sm font-libre font-normal p-4 my-4 border-0 focus:outline-none"
          rows={1} 
        />
      </div> */}
      {/* FIXED: Added whitespace-pre-wrap to preserve newlines and spaces */}
      <div className="p-3 my-3 lg:p-4 font-libre font-normal text-600 text-xs lg:text-sm whitespace-pre-wrap max-h-52 overflow-y-auto focus:outline-none">
        {kudo.kudo}
      </div>
      <div className="flex justify-between">
        <div className="flex items-center gap-1">
          {/* <button
            className="rounded-full font-medium font-libre text-sm btn"
            onClick={() => null}
          >
            <Image
              src={StarIcon}
              alt="starIcon"
              className="h-[18px] w-[18px]"
            />
          </button>
          <span>50</span> */}
        </div>
        <span className="font-libre font-normal text-xs text-200">
          {moment(kudo.created_at).fromNow()}
        </span>
      </div>
    </div>
  );
}
