import { NextRequest } from "next/server";
import {
  authenticateRequest,
  getUserProfile,
  jsonResponse,
} from "@/helpers/loginHelper";
import adminDB from "@/app/lib/admin/instant";
import {
  // createUniqueSlug,
  mergeAccount,
  // getUserProfileImage,
  updateUserProfile,
  uploadImage,
} from "@/app/actions/profile";
import { defaultProfileImageIDs } from "@/helpers/profileImages";
import * as Sentry from "@sentry/nextjs";
import moment from "moment";

export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request);

    if (!user) {
      return jsonResponse(401, "Unauthorized");
    }

    const formData = await request.formData();
    const name: any = formData.get("name");
    const bio: any = formData.get("bio");
    const mobile1: any = formData.get("mobile1");
    const mobile1_country_code: any = formData.get("mobile1_country_code");
    const email: any = formData.get("email");
    const profileImage: any = formData.get("profileImage");

    const mergeUserID: any = formData.get("userExistID");

    if (profileImage.size > 3 * 1024 * 1024) {
      return jsonResponse(400, "Image must be smaller than 3MB.");
    }

    // Validate OTP
    const userProfile = await getUserProfile(user.id);

    if (!userProfile) return jsonResponse(404, "User profile not found.");
    if (mergeUserID) {
      await mergeAccount(userProfile, mergeUserID);
    }

    if (profileImage) {
      try {
        const fileId = await uploadImage(profileImage, user.id);
        if (
          defaultProfileImageIDs.includes(userProfile?.$files?.id) ||
          !userProfile?.$files?.id
        )
          if (!userProfile?.$files?.id) {
            // this condition is temporary for old user
            adminDB.transact(
              adminDB.tx.user_profile[userProfile.id].link({ $files: fileId })
            );
          } else {
            // this is permanently
            adminDB.transact(
              adminDB.tx.user_profile[userProfile.id]
                .unlink({ $files: userProfile.$files.id })
                .link({ $files: fileId })
            );
          }
      } catch (err) {
        console.error("Image upload failed", err);
        Sentry.captureException(err);
        return jsonResponse(500, "Failed to upload profile image.");
      }
    }

    // let uniqueSlug = userProfile.slug;
    // if(name){
    //   uniqueSlug = await createUniqueSlug(name, user.id);
    // }
    const updateFields: Record<string, string> = {
      // slug: uniqueSlug,
      name,
      bio,
      mobile1,
      // photo_url,
      mobile1_country_code,
      updated_at: moment().format("YYYY-MM-DD HH:mm:ss"),
    };

    // if (email)
    //   handleEmailUpdate(
    //     newEmail,
    //     isEmailDummy,
    //     userId,
    //     userProfile,
    //     updateFields
    //   );
    // if (mobile1) handleMobileUpdate(mobile1, userProfile, updateFields);

    if (Object.keys(updateFields).length > 0 || email) {
      if (Object.keys(updateFields).length > 0) {
        await updateUserProfile(userProfile.id, updateFields);
      }
      if (email) {
        adminDB.transact([adminDB.tx.$users[user.id].update({ email })]);
      }
      if (mergeUserID) {
        return jsonResponse(
          200,
          "Accounts Merged and Profile updated successfully.",
          {
            success: true,
            profile: updateFields,
          }
        );
      }
      return jsonResponse(200, "Profile updated successfully.", {
        success: true,
        profile: updateFields,
      });
    }
    return jsonResponse(200, "No changes to update.");
  } catch (error: any) {
    const status = error?.response?.status || 500;
    if (status >= 500) {
      Sentry.captureException(error);
    }
    console.error("Error update profile:", error);
    return jsonResponse(
      status,
      error?.response?.data.message || "Internal server error"
    );
  }
}
