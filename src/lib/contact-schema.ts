import * as z from "zod/mini";

/**
 * The one definition of a valid contact message. The form runs it on submit
 * for instant inline errors; the server action runs it again, because the
 * client check is a convenience and anything can POST to an action.
 *
 * Written against zod/mini rather than the chainable `zod` API because it
 * ships to the browser: full zod is not tree-shakable and was ~390 KB of the
 * /contact bundle, which alone cost the route several Lighthouse points.
 * Every message is set explicitly, so mini's lack of a default locale never
 * shows.
 *
 * Field names match the EmailJS template variables, so they pass through to
 * the template unchanged.
 */
export const contactSchema = z.object({
  from_name: z
    .string()
    .check(z.trim(), z.minLength(1, "Please enter your name."), z.maxLength(100, "That name is a little long.")),
  // Piped so an empty field reports "enter your email", not "invalid email".
  reply_to: z.pipe(
    z.string().check(z.trim(), z.minLength(1, "Please enter your email.")),
    z.email("Please enter a valid email address."),
  ),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, "Please enter a message."),
      z.maxLength(5000, "Please keep it under 5,000 characters."),
    ),
});

export type ContactFields = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactFields;
export type FieldErrors = Partial<Record<ContactField, string>>;

/**
 * Visually hidden input that people never see and naive bots fill in. Named
 * like a plausible real field so form-filling bots take the bait.
 */
export const HONEYPOT_FIELD = "company";

export interface ContactState {
  status: "idle" | "success" | "error";
  /** Form-level message: success confirmation or a send failure. */
  message?: string;
  fieldErrors?: FieldErrors;
  /** Echoed back so React 19's post-action form reset doesn't wipe input on error. */
  values?: Partial<ContactFields>;
}

export const readContactForm = (data: FormData): Record<ContactField, string> => ({
  from_name: String(data.get("from_name") ?? ""),
  reply_to: String(data.get("reply_to") ?? ""),
  message: String(data.get("message") ?? ""),
});

/** First error per field, in the flat shape the form renders. */
export const validateContact = (input: Record<ContactField, string>) => {
  const result = contactSchema.safeParse(input);
  if (result.success) return { data: result.data, fieldErrors: undefined };
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ContactField;
    fieldErrors[field] ??= issue.message;
  }
  return { data: undefined, fieldErrors };
};
