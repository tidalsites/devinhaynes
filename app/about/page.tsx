import { site } from "@/content/site";
import Link from "next/link";
import { ToolCard } from "./ToolCard";
import { Metadata } from "next";
import { LuGithub, LuArrowRight } from "react-icons/lu";

export const metadata: Metadata = {
  title: `About ${site.name}`,
  description: site.bio,
};

export default function About() {
  return (
    <div className=" min-h-screen grow bg-neutral-300 dark:bg-background">
      <div className="flex flex-col xl:grid xl:grid-cols-2 xl:grid-rows-[auto_1fr_auto] justify-between max-w-7xl gap-12 py-24 px-6 md:px-16">
        <div>
          <div>
            <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight mb-8">
              About {site.name}
            </h1>
          </div>
          <div className="flex flex-col gap-2 max-w-prose leading-8">
            <p>{site.bio}</p>
            {site.profile.map(({ heading, paragraphs }) => (
              <section key={heading} className="mt-6 space-y-2">
                <h2 className="text-2xl font-semibold">{heading}</h2>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
            <h2 className="mt-6 text-2xl font-semibold">{site.business.name}</h2>
            <p>{site.business.role} · {site.business.dates}</p>
            <p>{site.business.summary}</p>
            <h2 className="mt-6 text-2xl font-semibold">Experience</h2>
            {site.experience.map(({ name, role, dates, summary }) => (
              <section key={name} className="mt-3">
                <h3 className="font-semibold">{name}</h3>
                <p className="text-sm text-neutral-700 dark:text-neutral-300">{role} · {dates}</p>
                <p className="mt-1">{summary}</p>
              </section>
            ))}
          </div>
        </div>

        <div className="flex flex-col ml-auto row-span-3">
          <h2 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight">
            Tools & Tech
          </h2>
          <div className="flex flex-wrap xl:flex-col w-fit gap-8 mt-6">
            {site.skills.map((group) => (
              <ToolCard key={group.topic} {...group} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight">
            Projects
          </h2>
          <p className="max-w-prose leading-8">
            Devin has worked on numerous professional and personal projects. You
            can view his Github here. Or check out his portfolio.
          </p>
          <div className="flex gap-2">
            <a
              href={site.links.github}
              target="_blank"
              className="outline outline-neutral-500 dark:outline-neutral-800 bg-neutral-200 dark:bg-neutral-900 hover:bg-slate-500 hover:text-neutral-300 transition-colors hover:dark:bg-slate-800 px-4 py-2 rounded-xl flex gap-2 items-center"
            >
              <LuGithub />
              Github
            </a>
            <Link
              href="/portfolio"
              className="outline outline-neutral-500 dark:outline-neutral-800 bg-neutral-200 dark:bg-neutral-900 hover:bg-slate-500 hover:text-neutral-300 transition-colors hover:dark:bg-slate-800 px-4 py-2 rounded-xl flex gap-2 items-center"
            >
              Portfolio
              <LuArrowRight />
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight">
            Get in Touch
          </h2>
          <Link
            href="/contact"
            className="outline outline-neutral-500 dark:outline-neutral-800 bg-neutral-200 dark:bg-neutral-900 hover:bg-slate-500 hover:text-neutral-300 transition-colors hover:dark:bg-slate-800 px-4 py-2 rounded-xl flex gap-2 items-center w-fit"
          >
            Contact Me
            <LuArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
