import "server-only";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import Handlebars from "handlebars";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER_EMAIL, // Your Google Workspace email
    pass: process.env.GMAIL_APP_PASSWORD, // The app password you generated
  },
});

export const sendOtpEmail = async (toEmail: string, otp: string) => {
  try {
  const templatePath = path.join(
    process.cwd(),
    "src",
    "app",
    "emailTemplates",
    "otpTemplate.html"
  );

  // Read the file content
  let emailHtml = fs.readFileSync(templatePath, "utf8");

  emailHtml = emailHtml.replace("{{otp}}", otp);
  const params = {
    from: process.env.GMAIL_USER_EMAIL,
    to: toEmail,
    subject: "Cheer Champion OTP Verification",
    html: emailHtml,
  };
    await transporter.sendMail(params);
  } catch (error: any) {
    console.error("Error sending OTP email:", error);
    throw error;
  }
};

export async function sendKudoEmail(
  receivers: any[],
  sender: any,
  kudoID: string,
  kudo: any
) {
  const sentEmails = [];

  for (const receiver of receivers) {
    const { $users, email2, email3, name } = receiver;
    const senderName = sender.name || "";
    // const senderEmail = sender.$users.email.includes("@cheerchampion.com") ? process.env.GMAIL_USER_EMAIL : sender.$users.email
    // Collect valid numbers
    const emails = [$users.email, email2, email3].filter((email) => email);
    const templatePath = path.join(
      process.cwd(),
      "src",
      "app",
      "emailTemplates",
      "kudoTemplate.html"
    );
    // Read the file content
    let emailHtml = fs.readFileSync(templatePath, "utf8").toString();
    const brandLogo = `${process.env.NEXT_PUBLIC_BASE_URL}/brandLightLogo.png`;
    emailHtml = emailHtml.replace("{{kudoID}}", kudoID);
    emailHtml = emailHtml.replace(/{{sender}}/g, senderName);
    emailHtml = emailHtml.replace("{{recipientName}}", name);
    emailHtml = emailHtml.replace("{{brandLogoURL}}", brandLogo);
    emailHtml = emailHtml.replace("{{kudoImageURL}}", kudo.file_url);
    emailHtml = emailHtml.replace("{{kudoMessage}}", kudo.kudo);
    for (const email of emails) {
      try {
        const params:any = {
          from: process.env.GMAIL_USER_EMAIL,
          to: email,
          subject: `🎉 Cheer from ${senderName}! 🎉`,
          html: emailHtml,
        };
        if(!sender.$users.email.includes("@cheerchampion.com")){
          params.replyTo = sender.$users.email
        }
        const sentEmail = await transporter.sendMail(params);
        sentEmails.push(sentEmail);
      } catch (error) {
        console.error(`Failed to send message to ${email}:`, error);
        throw error;
      }
    }
  }
  return sentEmails;
}
export async function reportIssue(
  sender: string,
  email: string,
  message: string,
  file: File | null
) {
  try {
    const params: any = {
      from: email,
      to: "dev@cheerchampion.com",
      subject: `New Feedback from ${sender}`,
      text: message,
    };

    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());
      params.attachments = [
        {
          filename: file.name,
          content: buffer,
        },
      ];
    }
    return await transporter.sendMail(params);
  } catch (error) {
    console.error(`Failed to send message to ${sender}:`, error);
    throw error;
  }
}

export async function testReportIssue(
  message: string,
) {
  try {
    const params: any = {
      from:process.env.GMAIL_USER_EMAIL,
      to: "dev@cheerchampion.com",
      subject: `Auto test failed`,
      html: message,
      attachment: ""
    }

    return await transporter.sendMail(params);
  } catch (error) {
    console.error(`Failed to send test failed message to`, error);
    throw error;
  }
}


export const sendTestReportEmail = async (
  passedTests: string[],
  failedTests: string[]
) => {
  try {
    const isSuccess = failedTests.length === 0;
    const subject = isSuccess
      ? "✅ All Playwright Tests Passed"
      : "❌ Some Playwright Tests Failed";

    // Load & compile HTML template
    const templatePath = path.join(
      process.cwd(),
      "src",
      "app",
      "emailTemplates",
      "testReportTemplate.html"
    );
    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const compileTemplate = Handlebars.compile(templateHtml);

    const htmlContent = compileTemplate({
      statusText: isSuccess ? "Passed ✅" : "Failed ❌",
      statusClass: isSuccess ? "passed" : "failed",
      passedCount: passedTests.length,
      failedCount: failedTests.length,
      failedTests: failedTests.length > 0 ? failedTests : null,
    });

    const mailOptions = {
      from: process.env.GMAIL_USER_EMAIL,
      to: process.env.DEV_EMAIL,
      subject,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log("📬 Test summary email sent.");
  } catch (error) {
    console.error("❌ Failed to send test report email:", error);
  }
};