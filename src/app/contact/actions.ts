"use server";

import { HONEYPOT_FIELD, readContactForm, validateContact, type ContactState } from "@/lib/contact-schema";

/*
 * Overridable so the e2e suite can point the action at a local mock (see
 * e2e/mock-emailjs.mjs) and exercise the full send path without sending mail.
 * Read per request, not at module load, so it follows the runtime env.
 */
const emailjsEndpoint = () => process.env.EMAILJS_ENDPOINT || "https://api.emailjs.com/api/v1.0/email/send";

const SEND_FAILED = "Sorry, your message couldn't be sent right now. Please try again later, or reach me on LinkedIn.";

/*
 * Sends through EmailJS's REST API from the server. This calls the same
 * service and template the browser SDK used, so nothing changes on the
 * EmailJS side except two account settings:
 *   - Account → Security → "Allow EmailJS API for non-browser applications"
 *   - a private key, sent as `accessToken`
 * None of these variables are NEXT_PUBLIC_, so none reach the client bundle.
 */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = readContactForm(formData);

  // A bot filled the hidden field. Report success so it has no signal to
  // adapt to, and send nothing.
  if (String(formData.get(HONEYPOT_FIELD) ?? "") !== "") {
    return { status: "success", message: "Message sent!" };
  }

  const { data, fieldErrors } = validateContact(values);
  if (!data) return { status: "error", fieldErrors, values };

  const { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } = process.env;
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY || !EMAILJS_PRIVATE_KEY) {
    console.error("Contact form: EmailJS environment variables are not set.");
    return { status: "error", message: SEND_FAILED, values };
  }

  try {
    const response = await fetch(emailjsEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        accessToken: EMAILJS_PRIVATE_KEY,
        template_params: data,
      }),
    });
    if (!response.ok) {
      console.error(`Contact form: EmailJS responded ${response.status}: ${await response.text()}`);
      return { status: "error", message: SEND_FAILED, values };
    }
  } catch (error) {
    console.error("Contact form: EmailJS request failed.", error);
    return { status: "error", message: SEND_FAILED, values };
  }

  return { status: "success", message: "Message sent! I'll get back to you soon." };
}
