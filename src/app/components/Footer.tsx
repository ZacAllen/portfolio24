import { GitHubIcon, LinkedInIcon } from "./icons";

const socials = [
  { href: "https://www.linkedin.com/in/zachsallen/", label: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://github.com/ZacAllen", label: "GitHub", Icon: GitHubIcon },
];

const Footer = () => (
  <footer className="h-16 w-full border-t-[0.5px] border-gray-500 bg-transparent">
    <div className="grid h-full grid-cols-12 items-center">
      <div className="col-span-1" />
      <div className="col-span-10 flex flex-row justify-between">
        <p className="font-body text-base text-fg">Copyright © 2026 | Zach Allen</p>
        <div className="flex">
          {socials.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="pr-4 text-fg transition hover:opacity-70"
            >
              <Icon className="h-7 w-7" />
            </a>
          ))}
        </div>
      </div>
      <div className="col-span-1" />
    </div>
  </footer>
);

export default Footer;
