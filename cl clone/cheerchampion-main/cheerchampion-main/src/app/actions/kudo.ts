import "server-only";
import adminDB from "../lib/admin/instant";
import { sendKudoWhatsAppMessage } from "../lib/services/aisensyServices";
import { sendKudoEmail } from "../lib/services/googleMail";
import { getUserProfilesByUserIds } from "./profile";
import { getUserProfile } from "@/helpers/loginHelper";
import moment from "moment";
import { s3Client } from "../lib/s3Config";
import { PutObjectCommand } from "@aws-sdk/client-s3";
// import { sendKudoSMS } from "../lib/services/SMSServices";

export async function sendKudoMessages(
  kudoID: string,
  kudo: any,
  receiverUserIDs: string[],
  userID: string
) {
  try {
    const receivers = await getUserProfilesByUserIds(receiverUserIDs);
    const currentUserProfile = await getUserProfile(userID);
    const senderName = currentUserProfile?.name || "";
    const message = await sendKudoWhatsAppMessage(
      receivers,
      senderName,
      kudoID,
      kudo
    );
    const emails = await sendKudoEmail(
      receivers,
      currentUserProfile,
      kudoID,
      kudo
    );
    return [...message, ...emails];
  } catch (error) {
    throw error;
  }
}

export async function getKudoDetails(kudoID: string) {
  try {
    const kudoDetails: any = await adminDB.query({
      kudos: {
        $: {
          where: {
            id: kudoID,
          },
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
      },
    });
    if (kudoDetails.kudos.length) {
      return kudoDetails.kudos[0];
    }
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to get kudo");
  }
}

export async function getImageTypeFromUrl(url: string) {
  const match = url.match(/\.(gif|png|jpe?g)(\?|#|$)/i);
  return match ? match[1].toLowerCase() : null;
}
export async function getRecentlySentSameKudo(userId: string, message: string,fileURL:string) {
  const oneMinuteAgo = moment.utc().subtract(1, "minute").toISOString();
  try {
    const result: any = await adminDB.query({
      kudos: {
        $: {
          where: {
            and: [
              { "$users.id": userId },
              { kudo: message },
              { created_at: { $gt: oneMinuteAgo } },
              { file_url: fileURL },
            ],
          },
          order: { serverCreatedAt: "desc" },
          limit: 1,
        },
      },
    });
     const kudos = result.kudos;
    if (kudos.length) {
      return kudos[0];
    }
    return null;
  } catch (error) {
    console.error("Error fetching recent kudo:", error);
    // throw error;
  }
}


export async function uploadKudoImageToBucket(file: File) {
  try {
    const arrayBuffer = await file.arrayBuffer();
       const buffer = Buffer.from(arrayBuffer);
       
       const timestamp = Date.now();
       const randomString = Math.random().toString(36).substring(2, 15);
       const fileName = file.name;
       const extension = fileName.split('.').pop() ;
       const s3FileName = `kudos/${timestamp}-${randomString}.${extension}`;
   
       await s3Client.send(new PutObjectCommand({
         Bucket: process.env.AWS_S3_BUCKET_NAME!,
         Key: s3FileName,
         Body: buffer,
         ContentType: file.type,
       }));
   
       // Generate public S3 URL
      return `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3FileName}`;
  } catch (error) {
    console.error("Error fetching recent kudo:", error);
    // throw error;
  }
}