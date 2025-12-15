"use client";
import { useState, useEffect } from "react";
import { useInstantDB } from "@/app/context/InstantProvider";
import { useUserContext } from "@/app/context/UserContext";
import { kudoQueries } from "../models/kudoPostModel";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

// Define the type for a Kudo
export interface Kudo {
  id: string;
  kudo?: string;  // Optional to prevent missing property errors
  $users?: any[]; // Optional array
  kudo_receiver?: any[];
  createdAt?: string;
}

// Define the type for PageInfo
// interface PageInfo {
//   kudos?: {
//     endCursor?: string | null;
//   };
// }

// Define the type for QueryResult
// interface QueryResult {
//   kudos: Kudo[];
//   pageInfo?: PageInfo;
// }

export function useFeedsViewModel() {
  const [kudos, setKudos] = useState<Kudo[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "given" | "received">("all");
  const { t } = useTranslation();
  const { user } = useUserContext();
  const db = useInstantDB();
  const router = useRouter();

  const query: any =
    user?.id ? kudoQueries[filter](user.id, cursor) : { kudos: [] };

  const kudosCounts = db.useQuery(kudoQueries.count(user?.id || ""));
  const { isLoading, data, pageInfo }:any = db.useQuery({ kudos: query });
  const {kudos:kudoList,kudo_receiver,user_profile } = kudosCounts?.data?.$users[0] || {}
  const sentCount = kudoList?.length || 0;
  const receivedCount = kudo_receiver?.length || 0;

  useEffect(() => {
    if (data?.kudos?.length) {
      setKudos((prev) => (cursor ? [...prev, ...data.kudos] : data.kudos));
    }
  }, [data?.kudos]);

  const loadMoreKudos = () => {
    setCursor(pageInfo?.kudos?.endCursor || null);
  };

  const resetData = () => {
    setKudos([]);
    setCursor(null);
  };

  useEffect(() => {
    resetData();
  }, [filter]);

  const onDeleteSuccess = (kudoId:string) => {
    setKudos(prev => prev.filter(kudo => kudo.id !== kudoId))
  }

  return {
    kudos,
    isLoading,
    sentCount,
    receivedCount,
    profilePhoto: user_profile?.$files?.url,
    filter,
    setFilter,
    loadMoreKudos,
    pageInfo,
    redirectToSendKudo: () => router.push("/"),
    onDeleteSuccess,
    t,
  };
}
