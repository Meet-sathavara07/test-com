import adminDB from "@/app/lib/admin/instant";
import {
  authenticateRequest,
  createInitProfile,
  createTokenHandler,
  extractNameFromMessage,
  getGenderFromName,
  jsonResponse,
} from "@/helpers/loginHelper";
import moment from "moment";
import { id } from "@instantdb/admin";
import {
  getRecentlySentSameKudo,
  sendKudoMessages,
  uploadKudoImageToBucket,
} from "@/app/actions/kudo";
import * as Sentry from "@sentry/nextjs";
import { checkUserAccountExist } from "@/app/actions/users";

export async function POST(request: Request) {
  try {
    const user = await authenticateRequest(request);
    if (!user) {
      return jsonResponse(401, "Unauthorized");
    }

    const formData = await request.formData();
    const message: any = formData.get("message");
    const file_url: any = formData.get("file_url");
    const recipients: any = formData.get("recipients");
    const isSendAnyway: any = formData.get("isSendAnyway");
    const fileType: any = formData.get("fileType");
   

    // const { message, file_url, recipients, fileType, isSendAnyway } =
    //   await request.json();

    if (!message) {
      return jsonResponse(400, "No kudo message provided");
    }

    if (!file_url) {
      return jsonResponse(400, "No kudo image provided");
    }
    if (!recipients?.length) {
      return jsonResponse(400, "No kudo receiver provided");
    }

    const recentKudo = await getRecentlySentSameKudo(
      user.id,
      message,
      file_url
    );

    if (recentKudo && !isSendAnyway) {
      return jsonResponse(
        429,
        "You've already sent this kudo recently. Please wait a moment."
      );
    }
    let fileURL = file_url;

    if (fileType === "upload") {
      fileURL = await uploadKudoImageToBucket(file_url);
    }

    const kudo = {
      created_at: moment.utc().toISOString(),
      kudo: message,
      file_url: fileURL,
    };
    const receiverUserIDs = await Promise.all(
      recipients.map(async (recipient: any) => {
        try {
          const { email, mobile, countryCode } = recipient;
          const identifier = email || mobile;
          const userExists = await checkUserAccountExist(
            identifier,
            countryCode
          );
          if (userExists) return userExists.id;
          const token = await createTokenHandler(identifier, "", countryCode);
          // extract name from kudo message while send kudo to new account
          const extractedName = await extractNameFromMessage(message);
          let extractedGender = "";
          if (extractedName) {
            // extract gender from name
            extractedGender = await getGenderFromName(extractedName);
          }
          const newUser = await createInitProfile(
            token,
            identifier,
            countryCode,
            extractedName,
            "",
            "",
            extractedGender
          );
          return newUser?.id;
        } catch (error) {
          throw error;
        }
      })
    );
    const kudoID = id();
    const recipientTransactions = receiverUserIDs.map((receiverID) => {
      const kudoReceiveID = id();
      return adminDB.tx.kudo_receiver[kudoReceiveID]
        .update({ kudos: kudoID })
        .link({ $users: receiverID });
    });
    await adminDB.transact([
      adminDB.tx.kudos[kudoID].update(kudo).link({ $users: user.id }),
      ...recipientTransactions,
    ]);
    try {
      await sendKudoMessages(kudoID, kudo, receiverUserIDs, user.id);
    } catch (err: any) {
      console.error("Message/email sending failed:", err);
      Sentry.captureException(err);
      return jsonResponse(
        200,
        "Kudo sent, but some messages may not have been delivered.",
        {
          kudoID,
          deliveryStatus: "partial",
        }
      );
      // Do not throw — continue to respond with success
    }

    return jsonResponse(200, "Kudo sent successfully!", { kudoID });
  } catch (error: any) {
    const status = error?.response?.status || 500;
    if (status >= 500) {
      Sentry.captureException(error);
    }
    console.error(error, "error while send kudo");
    return jsonResponse(
      status,
      error?.response?.data.message || "Internal server error"
    );
  }
}
