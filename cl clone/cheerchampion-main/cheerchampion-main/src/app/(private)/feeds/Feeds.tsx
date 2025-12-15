"use client";
import React from "react";
import ProfilePlaceholderImage from "@/assets/defaultProfile.png";
import GivenIcon from "@/assets/icon/given-icon.svg";
import ReceivedIcon from "@/assets/icon/received-icon.svg";
import LayoutImage from "@/assets/layouts/kudo-background.svg";
import MobileLayoutImage from "@/assets/layouts/mobile-kudo-background.svg";
import Image from "next/image";
import KudoCard from "@/app/components/Cards/KudoCard";
import Link from "next/link";
import { useFeedsViewModel } from "@/app/viewModels/feedsViewModal";
import Loader from "@/app/components/Loader";

export default function Feeds() {
  const {
    kudos,
    sentCount,
    receivedCount,
    filter,
    setFilter,
    loadMoreKudos,
    pageInfo,
    redirectToSendKudo,
    isLoading,
    profilePhoto,
    onDeleteSuccess,
    t,
  } = useFeedsViewModel();

  return (
    <section>
      <div className="py-4 lg:py-7 lg:grid grid-cols-12 gap-4 px-4 lg:px-15 max-w-[120rem] mx-auto">
        <div className="p-4 rounded-full hidden lg:flex lg:col-span-9 bg-primary-light">
          <div className="lg:h-[30px] h-[24px] w-[24px] lg:w-[30px] border-[2px] mr-2 border-primary overflow-hidden flex justify-center items-center rounded-full">
            <Image
              src={profilePhoto || ProfilePlaceholderImage}
              alt="profile"
              width={35}
              height={35}
              className="h-[30px] w-[30px] lg:h-[35px] lg:w-[35px] object-cover"
            />
          </div>
          <input
            onClick={() => redirectToSendKudo()}
            placeholder={t("feeds.inputPlaceholder")}
            className="text-xs font-libre font-medium text-600 placeholder:text-600 w-full"
          />
        </div>
        <div className="w-full justify-around sm:justify-center gap-2 flex lg:hidden">
          <div className="p-2 px-4 flex-col md:flex-row items-center bg-[#F0C047] text-white flex rounded-md gap-1">
            <span className="text-md font-bold font-libre">{sentCount}</span>
            <label className="text-xs font-bold font-libre text-nowrap">
              {t("general.kudosSent")}
            </label>
          </div>
          <div className="p-2 px-4 flex-col md:flex-row items-center text-white flex rounded-md bg-primary gap-1">
            <span className="text-md font-bold font-libre">
              {receivedCount}
            </span>
            <label className="text-xs font-bold font-libre text-nowrap">
              {t("general.kudosReceived")}
            </label>
          </div>
          <div className="p-2 px-4 flex-col md:flex-row items-center text-white flex rounded-md bg-[#B7D368] gap-1">
            <span className="text-md font-bold font-libre">
              {sentCount + receivedCount}
            </span>
            <label className="text-xs font-bold font-libre text-nowrap">
              {t("feeds.overallKudos")}
            </label>
          </div>
        </div>
      </div>

      <div className="relative h-[calc(100dvh-144px)] lg:h-[calc(100dvh-199px)] w-full">
        <Image
          src={LayoutImage}
          alt="Layout Image"
          className="h-full w-full hidden lg:block object-top object-cover"
        />
        <Image
          src={MobileLayoutImage}
          alt="Layout Image"
          className="h-full w-full lg:hidden object-top object-cover"
        />
        <div className="py-4 lg:py-7 absolute top-0 left-0 h-full w-full overflow-y-auto">
          <div className="flex gap-2 relative  lg:-top-7 px-4 lg:px-15 max-w-[120rem] mx-auto">
            {(
              ["all", "received", "given"] as Array<
                "all" | "given" | "received"
              >
            ).map((type) => (
              <button
                key={type}
                className={`rounded-full font-semibold font-libre text-xs btn px-4 py-1 flex gap-2 items-center h-8 ${
                  filter === type
                    ? "bg-[#FFC229] hover:bg-[#FFC229]/70"
                    : "bg-[#F6F6F6] border-[#D9D9D9]"
                }`}
                onClick={() => setFilter(type)}
              >
                {type === "received" && (
                  <Image
                    src={ReceivedIcon}
                    alt="Received"
                    className="h-[17px] w-[17px]"
                  />
                )}
                {type === "given" && (
                  <Image
                    src={GivenIcon}
                    alt="Given"
                    className="h-[17px] w-[17px]"
                  />
                )}

                <span className="font-semibold font-libre text-xs">
                  {t(
                    `feeds.filter.${type}`
                  )}
                </span>
              </button>
            ))}
          </div>
          {/* bg-white/33 */}
          <div className="hidden justify-center gap-2 py-4 lg:flex ">
            <div className="p-2 items-center bg-[#F0C047] text-white flex rounded-md gap-1">
              <span className="text-md font-bold font-libre">{sentCount}</span>
              <label className="text-xs font-bold font-libre">
              {t("general.kudosSent")}
              </label>
            </div>
            <div className="p-2 items-center text-white flex rounded-md bg-primary gap-1">
              <span className="text-md font-bold font-libre">
                {receivedCount}
              </span>
              <label className="text-xs font-bold font-libre">
              {t("general.kudosReceived")}
              </label>
            </div>
            <div className="p-2 items-center text-white flex rounded-md bg-[#B7D368] gap-1">
              <span className="text-md font-bold font-libre">
                {sentCount + receivedCount}
              </span>
              <label className="text-xs font-bold font-libre">
              {t("feeds.overallKudos")}
              </label>
            </div>
          </div>

          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center">
              <div>
                <Loader className="h-20 w-20 !border-primary border-t-5 border-b-5 " />
              </div>
            </div>
          ) : kudos?.length ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 py-5 px-0 md:px-4 lg:px-15 max-w-[120rem] mx-auto">
                {kudos.map((kudo: any) => (
                  <div key={kudo.id} className="col-span-1">
                    <KudoCard
                      kudo={kudo}
                      onDeleteSuccess={onDeleteSuccess}
                      isShowDeleteOption={true}
                    />
                  </div>
                ))}
              </div>
              {pageInfo?.kudos?.hasNextPage && (
                <div className="py-4 lg:py-5 flex justify-center">
                  <Link
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      loadMoreKudos();
                    }}
                    className="text-secondary-dark text-xs lg:text-sm font-libre font-medium italic underline"
                  >
                   {t("feeds.loadMore")}
                  </Link>
                </div>
              )}
            </>
          ) : (
            <p className="text-center py-8 text-secondary-dark text-md font-libre font-medium">
              {t("feeds.noKudoFound")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
