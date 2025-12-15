import { cookies } from "next/headers";
import { authenticateRequest, jsonResponse } from "@/helpers/loginHelper";
import * as Sentry from "@sentry/nextjs";

export async function POST(request:Request) {
  try {
    const user = await authenticateRequest(request);
    if (!user) {
      return jsonResponse(401, "Unauthorized");
    }
    
    const cookieStore = await cookies();

    cookieStore.set("auth_token", "", {
      maxAge: 0,
      path: "/",
    });

    return jsonResponse(200, "Logout successful");
  } catch (error: any) {
    Sentry.captureException(error);
    return jsonResponse(500, "Something went wrong.", { error: error.message });
  }
}
