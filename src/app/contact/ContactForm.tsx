"use client";

import { useActionState, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import clsx from "clsx";
import {
  HONEYPOT_FIELD,
  readContactForm,
  validateContact,
  type ContactField,
  type ContactState,
  type FieldErrors,
} from "@/lib/contact-schema";
import { sendContact } from "./actions";

const label = "block font-body text-base text-fg";

const field =
  "w-full rounded border border-fg bg-fg/5 px-3 py-3 font-body text-fg placeholder:text-fg/60 focus:outline-2 focus:outline-fg md:w-3/4 aria-invalid:border-red-800 dark:aria-invalid:border-red-300";

const errorText = "mt-1 font-body text-sm text-red-800 dark:text-red-300";

const initialState: ContactState = { status: "idle" };

const fields: { name: ContactField; label: string; type?: string; placeholder?: string; multiline?: boolean }[] = [
  { name: "from_name", label: "Full Name", placeholder: "Your name" },
  { name: "reply_to", label: "Email Address", type: "email", placeholder: "Email" },
  { name: "message", label: "Message", multiline: true },
];

/** Separate component because useFormStatus reads the *enclosing* form. */
const SubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="m-4 w-30 cursor-pointer rounded-4xl bg-fg py-2 font-body font-semibold text-fg-inverse transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Sending…" : "Submit"}
    </button>
  );
};

/*
 * Validation runs twice against the same schema: here on submit, for instant
 * inline errors without a round trip, and again in the server action, which
 * is the check that actually matters. Without JavaScript the form still posts
 * to the action and the server's errors render the same way.
 */
const ContactForm = () => {
  const [state, formAction] = useActionState(sendContact, initialState);
  const [clientErrors, setClientErrors] = useState<FieldErrors>();

  const errors = clientErrors ?? state.fieldErrors ?? {};

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const { fieldErrors } = validateContact(readContactForm(new FormData(event.currentTarget)));
    setClientErrors(fieldErrors);
    if (!fieldErrors) return; // valid: let the action run

    event.preventDefault();
    const firstInvalid = fields.find(({ name }) => fieldErrors[name]);
    if (firstInvalid) (event.currentTarget.elements.namedItem(firstInvalid.name) as HTMLElement | null)?.focus();
  };

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate>
      {fields.map(({ name, label: text, type, placeholder, multiline }) => {
        const error = errors[name];
        const shared = {
          id: name,
          name,
          className: field,
          placeholder,
          defaultValue: state.values?.[name],
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${name}-error` : undefined,
        };
        return (
          <div className="mb-4" key={name}>
            <label className={label} htmlFor={name}>
              {text}
            </label>
            {multiline ? <textarea {...shared} rows={6} /> : <input {...shared} type={type ?? "text"} />}
            {error && (
              <p id={`${name}-error`} className={errorText}>
                {error}
              </p>
            )}
          </div>
        );
      })}

      {/* Honeypot: off-screen rather than display:none, which some bots skip. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={HONEYPOT_FIELD}>Company</label>
        <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <SubmitButton />

      {state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={clsx("font-body text-base", state.status === "error" ? errorText : "text-fg")}
        >
          {state.message}
        </p>
      )}
    </form>
  );
};

export default ContactForm;
