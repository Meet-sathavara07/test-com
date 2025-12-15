"use client";
import * as Sentry from "@sentry/nextjs";

import { db } from "@/app/context/InstantProvider";
export async function getUserProfile(userId: string) {
  try {
    const query = {
      user_profile: {
        $: { where: { "$users.id": userId } },
        $files: {},
        $users: {},
      },
    };
    const { data } = await db.queryOnce(query);
    return data.user_profile[0] || null;
  } catch (error) {
    Sentry.captureException(error);
    console.error("Error fetching user profile:", error);
    throw error;
  }
}

// export async function getUserProfileBySlug(slug: string) {
//   try {
//     const userProfiles: any = await db.queryOnce({
//       user_profile: {
//         $: {
//           where: { slug: slug },
//         },
//         $users: {},
//         $files:{}
//       },
//     });
//     if (userProfiles.data?.user_profile?.length) {
//       return userProfiles.data.user_profile[0];
//     }
//     throw "Something went wrong!";
//   } catch (error: any) {
//     Sentry.captureException(error);
//     console.error("Error fetching user profiles:", error);
//     throw error.response?.data?.message || "Something went wrong!";
//   }
// }

export async function fetchGoogleImageAsFile(
  url: string,
  filename = "google-avatar.jpg"
) {
  const res = await fetch(url);
  if (res.ok) {
    const blob = await res.blob(); // Get blob from the image URL
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const file = new File([blob], filename, { type: contentType });
    return file;
  }
  return "";
}
