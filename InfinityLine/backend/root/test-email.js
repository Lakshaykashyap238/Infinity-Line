import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendTestEmail() {
  try {
    const { data, error } = await resend.emails.send({
      from: "Infinity Line <onboarding@resend.dev>",
      to: ["lakshaysimla@gmail.com"],
      subject: "Infinity Line - Test Email",
      html: "<h2>Email is working successfully!</h2>",
    });

    if (error) {
      console.log("Email Error:", error);
      return;
    }

    console.log("Email sent successfully:", data);
  } catch (error) {
    console.log("Error:", error);
  }
}

sendTestEmail();