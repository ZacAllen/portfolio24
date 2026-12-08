"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { sendEmail } from "@/utils/helpers/contact";
import { GitHubIcon, LinkedInIcon } from "../components/icons";

const label = "block font-body text-base text-fg";

const field =
  "w-full rounded border border-fg bg-fg/5 px-3 py-3 font-body text-fg placeholder:text-fg/60 focus:outline-2 focus:outline-fg md:w-3/4";

const socials = [
  { href: "https://www.linkedin.com/in/zachsallen/", name: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://github.com/ZacAllen", name: "GitHub", Icon: GitHubIcon },
];

const Contact = () => {
  const form = useRef<HTMLFormElement>(null);

  return (
    <div className="mx-auto mb-16 h-auto w-full max-w-4xl px-4 sm:px-6 md:mb-0 md:h-screen lg:px-8">
      <h1 className="flex w-full justify-center pt-12 font-display text-[4rem] text-fg">Get In Touch</h1>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <div className="mt-12 grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-6">
            <div className="mt-4 font-body text-2xl text-fg md:text-3xl">
              <p>Interested in working together?</p>
              <p>Send me a message and let&apos;s connect!</p>
            </div>

            <div className="hidden p-[5%] md:flex" />

            <div className="mt-4">
              <p className="mb-4 font-body text-2xl text-fg md:text-3xl">Or, find me on LinkedIn!</p>
              <div className="flex">
                {socials.map(({ href, name, Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={name}
                    className="pr-4 text-fg transition hover:opacity-70"
                  >
                    <Icon className="h-9 w-9" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6">
            <form ref={form} noValidate autoComplete="off" onSubmit={(e) => sendEmail(e, form)}>
              <div className="mb-4">
                {/* Each field has a unique id; all three previously shared
                    id="outlined-required", which broke label association. */}
                <label className={label} htmlFor="from_name">
                  Full Name
                </label>
                <input className={field} id="from_name" name="from_name" placeholder="Your name" required />
              </div>

              <div className="mb-4">
                <label className={label} htmlFor="reply_to">
                  Email Address
                </label>
                <input className={field} id="reply_to" name="reply_to" type="email" placeholder="Email" required />
              </div>

              <div className="mb-4">
                <label className={label} htmlFor="message">
                  Message
                </label>
                <textarea className={field} id="message" name="message" rows={6} required />
              </div>

              <button
                type="submit"
                className="m-4 w-30 cursor-pointer rounded-4xl bg-fg py-2 font-body font-semibold text-fg-inverse transition hover:opacity-90"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Contact;
