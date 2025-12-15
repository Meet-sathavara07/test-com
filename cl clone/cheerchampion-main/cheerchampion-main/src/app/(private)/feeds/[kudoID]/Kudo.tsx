"use client";
import React, { useEffect, useState } from "react";
import FullLayout from "@/assets/layouts/full-bottom-layout.svg";
import DarkBackground from "@/assets/dark-background.svg";
import Image from "next/image";
import { useInstantDB } from "@/app/context/InstantProvider";
import KudoCard from "@/app/components/Cards/KudoCard";
import Button from "@/app/components/Button";
import { useUserContext } from "@/app/context/UserContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Loader from "@/app/components/Loader";
import { useTranslation } from "react-i18next";
import * as Sentry from "@sentry/nextjs";
export interface Kudo {
  id: string;
  kudo?: string; // Optional to prevent missing property errors
  $users: any[]; // Optional array
  kudo_receiver?: any[];
  createdAt?: string;
}

export default function Kudo({
  params,
}: {
  params: Promise<{ kudoID: string }>;
}) {
  const db = useInstantDB();
  const [kudo, setKudo] = useState<Kudo | null>(null);
  const { user } = useUserContext();
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);
  const { t } = useTranslation();
 
  const getKudoHandler = async () => {
    setLoading(true);
    try {
      const { kudoID } = await params;
      const { data }: any = await db.queryOnce({
        kudos: {
          $: {
            where: {
              id: kudoID,
            },
          },
          kudo_receiver: {
            $users: {
              user_profile: {
                $files:{}
              },
            },
          },
          $users: {
            user_profile: {
              $files:{}
            },
          },
        },
      });
      setKudo(data.kudos[0]);
    } catch (error) {
      Sentry.captureException(error);
      console.error("Error fetching kudo:", error);
      toast.error("Failed to fetch kudo. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getKudoHandler();
  }, []);

  return (
    <div className="relative">
      <div className="h-[129px]" />
      <Image
        alt="layout"
        src={FullLayout}
        className="w-full h-[calc(100dvh-181px)] lg:h-[calc(100dvh-210px)] object-cover object-top "
      />
      <div className="absolute h-full top-0 left-0 w-full z-10">
        <div className="relative z-100 h-full w-full overflow-hidden ">
          <Image
            alt="background-image"
            src={DarkBackground}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute h-full top-0 left-0 w-full flex justify-center items-center">
            {isLoading ? (
              <div className="h-full min-h-[10rem] w-full flex items-center justify-center">
                <div>
                  <Loader className="h-14 w-14 !border-primary border-t-3 border-b-3" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-center items-center max-w-[20rem] lg:max-w-[30rem] h-[calc(100dvh-250px)] overflow-h-auto">
                {kudo && <KudoCard kudo={kudo} />}
                {user ? (
                  <div className="gap-2 flex justify-center">
                    <Button
                      onClick={() => router.push("/feeds")}
                      className="bg-white hover:bg-white border-1 border-secondary hover:border-[#3886CB] !text-secondary-dark "
                    >
                        {t("general.goToFeed")}
                    </Button>
                    <Button onClick={() => router.push("/")}>{t("general.sendKudos")}</Button>
                  </div>
                ) : (
                  <Button onClick={() => router.push("/login")}>
                    {t("kudoDetails.loginSignup")}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
