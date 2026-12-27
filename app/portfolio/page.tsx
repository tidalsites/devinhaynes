import type { Metadata } from "next";
import Image from "next/image";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `Portfolio | ${site.name}`,
  description: "Explore Devin’s AI prototypes, web applications and client websites.",
};

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-neutral-300 dark:bg-background py-24 px-6 md:px-10 lg:px-12">
      <h1 className="text-3xl font-semibold tracking-tight mb-10">Portfolio</h1>
      <div className="grid gap-10 lg:grid-cols-2 xl:grid-cols-3">
        {site.projects.map(({ name, category, image, summary }) => (
          <article key={name} className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-sm text-neutral-700 dark:text-neutral-300">{category}</p>
            {image && (
              <div className="relative aspect-[2/1]">
                <Image
                  fill
                  sizes="(min-width: 1280px) 33vw, (min-width: 1024px) 50vw, 100vw"
                  className="object-contain rounded-xl"
                  src={`/${image}`}
                  alt={`${name} website`}
                />
              </div>
            )}
            <p className="max-w-prose leading-7">{summary}</p>
          </article>
        ))}
      </div>
      {site.articles.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Writing</h2>
          {site.articles.map(({ name, summary, url }) => (
            <article key={url} className="mt-4">
              <h3><a className="underline" href={url}>{name}</a></h3>
              <p>{summary}</p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
