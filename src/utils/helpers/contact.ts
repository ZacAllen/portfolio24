import type { FormEvent, RefObject } from "react";
import emailjs from "@emailjs/browser";
import Swal from "sweetalert2";

interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export const validateFields = ({ name, email, message }: ContactFields) => {
  let errormsg = "";
  let status = true;
  if (!/\S/.test(name) || !/\S/.test(email) || !/\S/.test(message)) {
    //if any fields empty
    errormsg = "Please fill in all fields.";
    status = false;
  } else if (!/@/.test(email)) {
    errormsg = "Please include a valid email address.";
    status = false;
  }
  return { errormsg, status };
};

/*
 * Typed as-is; Phase 5.2 replaces this whole module with a server action, so
 * the `NEXT_PUBLIC_*` keys and SweetAlert popups are not worth reworking here.
 * The casts assert what create-env.js guarantees at build time.
 */
export const sendEmail = (e: FormEvent<HTMLFormElement>, form: RefObject<HTMLFormElement | null>) => {
  e.preventDefault();
  const isMobile = window.innerWidth < 640;
  const data = new FormData(e.currentTarget);
  const name = String(data.get("from_name") ?? "");
  const email = String(data.get("reply_to") ?? "");
  const message = String(data.get("message") ?? "");
  const { errormsg, status } = validateFields({ name, email, message });
  if (!status) {
    Swal.fire({
      width: isMobile ? "280px" : "400px",
      text: errormsg,
      confirmButtonText: "Ok",
      confirmButtonColor: "var(--color-brand)",
      backdrop: `rgba(76, 240, 109, 0.1)`,
    });
  } else if (form.current) {
    emailjs
      .sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID as string,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID as string,
        form.current,
        { publicKey: process.env.NEXT_PUBLIC_EMAIL_JS_USER_ID as string },
      )
      .then(
        () => {
          Swal.fire({
            width: isMobile ? "280px" : "400px",
            text: "Message sent!",
            confirmButtonText: "Ok",
            confirmButtonColor: "var(--color-brand)",
            backdrop: `rgba(76, 240, 109, 0.1)`,
          });
        },
        (error: unknown) => {
          console.error("Failed to send email, ", error);
        },
      );
  }
};
