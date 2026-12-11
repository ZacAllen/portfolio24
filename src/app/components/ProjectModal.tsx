"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import { projects } from "@/utils/helpers/projectsConfig";
import Modal from "./Modal";

interface ProjectModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Name of the project to show; matched against projectsConfig. */
  projectName: string;
}

const ProjectModal = ({ open, setOpen, projectName }: ProjectModalProps) => {
  const [isLoading, setLoading] = useState(true);

  // Derived, not stored. This was previously copied into state by an effect,
  // which meant an extra render on every selection.
  const project = projects.find((proj) => proj.name === projectName);

  const closeModal = () => {
    setLoading(true);
    setOpen(false);
  };

  if (!project?.name) return null;

  const links = [
    { href: project.projectLink, text: "View Project" },
    { href: project.githubLink, text: "View on Github" },
  ].filter((link): link is { href: string; text: string } => Boolean(link.href));

  return (
    <Modal open={open} onClose={closeModal} label={`${project.name} details`}>
      <div
        className={clsx(
          "flex max-h-[80vh] min-h-[65vh] w-[18rem] flex-col items-center overflow-y-scroll rounded-xl p-4 sm:w-[20rem] md:min-h-0 md:w-[40rem] md:justify-center md:overflow-hidden md:p-8 lg:w-[60rem]",
          project.bgClass,
        )}
      >
        {project.name !== "Copycat" ? (
          <>
            <div className="w-full pt-8 text-left md:pt-0">
              <h2 className="font-display text-5xl text-white [text-shadow:1px_1px_2px_black]">{project.name}</h2>
              <hr />
            </div>
            <div className="my-6 w-full gap-8 md:grid md:grid-cols-4">
              <div className="relative my-4 flex h-[10rem] items-center justify-center md:col-span-2 md:my-0 md:h-[20rem] md:w-full md:max-w-full">
                {isLoading && <div className="h-full w-full animate-pulse bg-gray-400/40" />}
                <Image
                  src={project.fullImage}
                  fill
                  sizes="(max-width: 768px) 90vw, 30rem"
                  className="object-cover [filter:drop-shadow(2px_5px_2px_black)]"
                  alt={`${project.name} screenshot`}
                  onLoad={() => setLoading(false)}
                />
              </div>
              <div className="my-4 w-full md:col-span-2 md:my-0">
                <p className="font-body text-2xl text-white">Tools &amp; Tech Stack:</p>
                <div className="flex w-full flex-wrap items-center gap-4">
                  {project.fullTypeline?.split(",").map((type) => (
                    <span key={type} className="rounded-4xl bg-pale px-2 py-1 font-body text-black">
                      {type}
                    </span>
                  ))}
                </div>
                <div className="my-4">
                  <p className="font-body text-base text-white">{project.description}</p>
                </div>
                <div className="absolute mt-8 flex flex-col">
                  {links.map(({ href, text }) => (
                    <Link
                      key={text}
                      href={href}
                      target="_blank"
                      className="font-body text-lg text-white underline"
                      prefetch
                    >
                      <span className="flex items-center gap-2">
                        {text} <ExternalLink size={20} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full text-center">
            <h2 className="font-display text-5xl text-white [text-shadow:1px_1px_2px_black]">Coming Soon</h2>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ProjectModal;
