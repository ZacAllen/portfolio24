import type { Metadata } from "next";
import * as motion from "motion/react-client";
import { GitHubIcon, LinkedInIcon } from "../components/icons";
import ContactForm from "./ContactForm";
import { BASE_OPEN_GRAPH, SITE_NAME } from "@/lib/site";

const title = "Contact";
const description = "Get in touch with Zach Allen, an Atlanta-based front-end developer.";

/*
 * openGraph and twitter are restated because Next does not merge them with
 * the layout's: without these, a shared /contact link previews as the home
 * page. Setting openGraph here also drops the inherited image, which is why
 * this segment has its own opengraph-image.tsx re-exporting the root one.
 */
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: { ...BASE_OPEN_GRAPH, title: `${title} | ${SITE_NAME}`, description, url: "/contact" },
  twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description },
};

const socials = [
  { href: "https://www.linkedin.com/in/zachsallen/", name: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://github.com/ZacAllen", name: "GitHub", Icon: GitHubIcon },
];

/*
 * A server component, so it can export route metadata. The only client code
 * on this page is the form itself and Motion's fade-in.
 */
const Contact = () => (
  <div className="mx-auto mb-16 h-auto w-full max-w-4xl px-4 sm:px-6 md:mb-0 md:min-h-screen lg:px-8">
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

        <div className="relative col-span-12 md:col-span-6">
          <ContactForm />
        </div>
      </div>
    </motion.div>
  </div>
);

export default Contact;
