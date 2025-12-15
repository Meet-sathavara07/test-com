"use client";

import * as Yup from "yup";
// const API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
// const API_URL = "https://api.openai.com/v1/chat/completions";
import * as Sentry from "@sentry/nextjs";
import toast from "react-hot-toast";
import axiosInstance from "../lib/axios";
import { parsePhoneNumberFromString } from "libphonenumber-js";
// const phoneRegex = /^\d{10,15}$/;

export interface Recipient {
  email: string;
  mobile: string;
  countryCode: string;
}

export interface Kudo {
  id: string;
  kudo: string;
  $users?: any[];
  kudo_receiver?: any[];
  createdAt?: string;
}

export const kudoQueries = {
  given: (userID: string, cursor: any) => ({
    $: {
      where: { $users: userID },
      order: { serverCreatedAt: "desc" },
      first: 10,
      after: cursor,
    },
    $users: {
      user_profile: {
        $files: {},
      },
    },
    kudo_receiver: {
      $users: {
        user_profile: {
          $files: {},
        },
      },
    },
  }),
  received: (userID: string, cursor: any) => ({
    $: {
      where: { "kudo_receiver.$users": userID },
      order: { serverCreatedAt: "desc" },
      first: 10,
      after: cursor,
    },
    $users: {
      user_profile: {
        $files: {},
      },
    },
    kudo_receiver: {
      $users: {
        user_profile: {
          $files: {},
        },
      },
    },
  }),
  all: (userID: string, cursor: any) => ({
    $: {
      where: {
        or: [{ "kudo_receiver.$users": userID }, { $users: userID }],
      },
      order: { serverCreatedAt: "desc" },
      first: 10,
      after: cursor,
    },
    kudo_receiver: {
      $users: {
        user_profile: {
          $files: {},
        },
      },
    },
    $users: {
      user_profile: {
        $files: {},
      },
    },
  }),
  count: (userID: string) => ({
    $users: {
      $: { where: { id: userID } },
      kudos: {},
      kudo_receiver: {},
      user_profile: {
        $files: {},
      },
    },
  }),
};

export const generateMessageFromAI = async (prompt: string) => {
  try {
    const response = await axiosInstance.post(
      "/api/openAI/generate-message",
      { prompt }
      // {
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${API_KEY}`,
      //   },
      // }
    );
    return response.data.message;
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    throw new Error(
      error.response?.data?.message || "Error generate AI message"
    );
  }
};
// export const generateMessageFromAI = async (prompt: string) => {
//   try {
//     const response = await axiosInstance.post(
//       API_URL,
//       {
//         model: "gpt-4o-mini",
//         messages: [{ role: "user", content: prompt }],
//         temperature: 0.7,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${API_KEY}`,
//         },
//       }
//     );
//     return response?.data?.choices[0]?.message || "";
//   } catch (error: any) {
//     throw new Error(
//       error.response?.data?.message || "Error generate AI message"
//     );
//   }
// };

export const sendKudo = async (postData: any, isSendAnyway: boolean) => {
  try {
    const response = await axiosInstance.post("/api/kudo/send", {
      message: postData.message,
      file_url: postData.file,
      recipients: postData.recipients,
      isSendAnyway: isSendAnyway,
    });
    if (response.data?.kudoID) {
      if (response.data?.deliveryStatus === "partial") {
        toast(response.data.message);
      }
      return { success: true };
    } else {
      throw new Error("Something went wrong!");
    }
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    throw new Error(error.response?.data?.message || "Failed to send Kudo.");
  }
};
export const deleteKudo = async (kudoId: string) => {
  try {
    const response = await axiosInstance.delete("/api/kudo/delete", {
      data: {
        kudoId,
      },
    });
    if (response.status === 200) {
      return response.data.message;
    } else {
      throw new Error("Something went wrong!");
    }
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    throw new Error("Failed to delete Kudo.");
  }
};

export const getValidationSchema = (recipients: Recipient[], countryCode: string) =>
  Yup.object().shape({
    email: Yup.string()
      .trim()
      .email("Invalid email address")
      .test(
        "email-or-mobile",
        "Either phone or email is required",
        function (value) {
          const { mobile } = this.parent;
          return !!value || !!mobile || recipients.length > 0;
        }
      ),

    mobile: Yup.string()
      .test("valid-if-present", "Invalid phone number", function (value) {
        if (!value) return true; // If mobile is empty, skip validation
        const phoneNumber = parsePhoneNumberFromString(`+${countryCode}${value}`);
        return phoneNumber?.isValid() ?? false;
      })
      .test(
        "email-or-mobile",
        "Either phone or email is required",
        function (value) {
          const { email } = this.parent;
          return !!value || !!email || recipients.length > 0;
        }
      ),
  });