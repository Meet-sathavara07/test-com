import "server-only";
// import { getImageTypeFromUrl } from "@/app/actions/kudo";
import axiosInstance from "../axios";
const AISENSY_API_URL = "https://backend.aisensy.com/campaign/t1/api/v2";

export async function sendKudoWhatsAppMessage(
  receivers: any[],
  senderName: string,
  kudoID: string,
  kudo: any
) {
  const messages = [];
  // const imageType = await getImageTypeFromUrl(kudo.file_url);
  const campaignName = "Cheer Champion Web kudo file Message";
  const filename = "kudo-image.gif";
  const cleanedKudoMessage = kudo.kudo
  .replace(/\s+/g, ' ')        // Collapse all whitespace (tabs, newlines, multiple spaces)
  .replace(/[“”‘’]/g, '"')     // Convert curly quotes to straight quotes
  .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remove zero-width characters
  .trim();
  // if (imageType !== "gif") {
  //   campaignName = "Cheer Champion Web kudo image Message";
  //   filename = `kudo-image.${imageType}`;
  // }

  for (const receiver of receivers) {
    const {
      mobile1,
      mobile1_country_code,
      mobile2,
      mobile2_country_code,
      mobile3,
      mobile3_country_code,
      name,
    } = receiver;

    // Collect valid numbers
    const numbers = [
      { number: mobile1, code: mobile1_country_code },
      { number: mobile2, code: mobile2_country_code },
      { number: mobile3, code: mobile3_country_code },
    ].filter((mobile) => mobile.code && mobile.number);

    for (const mobile of numbers) {
      try {
        const message = await axiosInstance.post(AISENSY_API_URL, {
          apiKey: process.env.AISENSY_API_KEY,
          campaignName: campaignName,
          destination: `+${mobile.code}${mobile.number}`,
          userName: "CheerChampion",
          templateParams: [name, senderName, cleanedKudoMessage],
          media: {
            url: kudo.file_url,
            filename: filename,
          },
          buttons: [
            {
              type: "button",
              sub_type: "URL",
              index: 0,
              parameters: [
                {
                  type: "text",
                  text: kudoID,
                },
              ],
            },
          ],
        });
        console.log(`Message sent to ${mobile.number}: ${message.data.submitted_message_id}`);
        messages.push(message);
      } catch (error) {

        console.error(`Failed to send message to ${mobile.number}:`, JSON.stringify(error, null, 2));
        throw error
      }
    }
  }

  return messages;
}

export async function sendOtpWhatsAppMessage(
  phoneNumber: string,
  code: string,
  countryCode: string
) {
  try {
    await axiosInstance.post(AISENSY_API_URL, {
      apiKey: process.env.AISENSY_API_KEY,
      campaignName: "otp varification",
      destination: `+${countryCode}${phoneNumber}`,
      userName: "CheerChampion",
      templateParams: [code],
      buttons: [
        {
          type: "button",
          sub_type: "url",
          index: 0,
          parameters: [
            {
              type: "text",
              text: code,
            },
          ],
        },
      ],
    });
  } catch (error: any) {
    console.error(JSON.stringify(error, null, 2), "");
    throw error
  }
}
