import Markdown from "react-markdown";
import { site } from "@/content/site";

const destinations = new Set(["/", "/portfolio", "/about", "/contact", ...Object.values(site.links)]);

type Props = { role: "assistant" | "user"; text: string };

export const Message = ({ role, text }: Props) => {
  if (role === "user") {
    return <div className="ml-auto w-fit max-w-10/12 whitespace-pre-wrap wrap-anywhere rounded-2xl p-4 bg-neutral-200 dark:bg-neutral-800">{text}</div>;
  }
  return (
    <div className="space-y-2 wrap-anywhere sm:max-w-10/12 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_pre]:overflow-auto">
      <Markdown
        skipHtml
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) => href && destinations.has(href)
            ? <a className="underline underline-offset-2" href={href}>{children}</a>
            : <>{children}</>,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
};
