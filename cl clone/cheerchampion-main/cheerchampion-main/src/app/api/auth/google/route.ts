import { jsonResponse } from "@/helpers/loginHelper";
import { NextRequest } from "next/server";
import * as Sentry from "@sentry/nextjs";
import axiosInstance from "@/app/lib/axios";
const EXTERNAL_API_URL = "https://www.googleapis.com/oauth2/v3/userinfo";
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    if (!token) {
      return jsonResponse(400, "Unauthorized");
    }
    const { data } = await axiosInstance.get(EXTERNAL_API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return jsonResponse(200, "", { user: data });
  } catch (error: any) {
    const status = error?.response?.status || 500;
    if (status >= 500) {
      Sentry.captureException(error);
    }
     return jsonResponse(
      status,
      error?.response?.data.message || "Internal server error"
    );
  }
}
