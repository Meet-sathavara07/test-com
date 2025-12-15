"use client";
import { fetchGoogleImageAsFile } from "@/helpers/clientSide/profile";
import * as Sentry from "@sentry/nextjs";
import axiosInstance from "../lib/axios";

export const sendOTP = async (
  identifier: string,
  countryCode: string,
  type: string
) => {
  try {
    const response = await axiosInstance.post("/api/send-otp", {
      identifier,
      type,
      countryCode,
    });
    return response.data;
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    throw error.response?.data?.message || "Error on sending OTP";
  }
};

export const verifyOTP = async (
  otp: string,
  identifier: string,
  countryCode: string,
  type: string
) => {
  try {
    const response = await axiosInstance.post("/api/verify-otp", {
      otp,
      identifier,
      countryCode,
      type,
    });
    return response.data;
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    throw new Error(error.response?.data?.message || "OTP verification failed");
  }
};

export const socialLogin = async (access_token: string) => {
  try {
    const { data } = await axiosInstance.post("/api/auth/google", {
      token: access_token,
    });
    if (data.user.email_verified) {
      const googleFile = await fetchGoogleImageAsFile(data.user.picture);
      const formData = new FormData();
      formData.append("googleImage", googleFile);
      formData.append("email", data.user.email);
      formData.append("name", data.user.name);
      return await axiosInstance.post("/api/auth/social-login", formData);
    }
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    console.error("Social login error:", error);
    throw new Error(error.response?.data?.message || "Social login failed");
  }
};

export const getGoogleContacts = async (access_token: string) => {
  try {
    const { data } = await axiosInstance.post("/api/google/contacts", {
      access_token: access_token,
    });
    return data.contacts
  } catch (error: any) {
    const status = error?.response?.status;
    if (status >= 500 || !status) {
      Sentry.captureException(error);
    }
    console.error("get google contacts error:", error);
  }
};