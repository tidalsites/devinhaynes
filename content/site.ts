// Public only: this data is displayed on the site and sent to the selected model.
type Entry = { name: string; summary: string };
type Position = Entry & { role: string; dates: string };
type Project = Entry & { category: string; image?: string };
type Article = Entry & { url: string };

export type SiteContent = {
  name: string;
  bio: string;
  profile: { heading: string; paragraphs: string[] }[];
  links: { github: string; linkedin: string };
  skills: { topic: string; tools: string[] }[];
  business: Position;
  experience: Position[];
  projects: Project[];
  articles: Article[];
};

export const site: SiteContent = {
  name: "Devin Haynes",
  bio: "Devin Haynes is a software engineer based in Mountain Home, Arkansas. He likes figuring out where people get stuck using software and making those tasks easier.",
  profile: [
    {
      heading: "How he got into programming",
      paragraphs: [
        "Devin grew up in Flippin, Arkansas, in the Ozark Mountains. He signed up for a vocational course in high school partly because it got him out of his regular classes for half the day. That’s where he learned about computer hardware.",
        "He went on to work in IT in the Navy, stationed in Virginia Beach. Tinkering with Raspberry Pis got him into programming. He liked the problem solving enough to switch his major to computer science.",
      ],
    },
    {
      heading: "How he works",
      paragraphs: [
        "Once Devin has about 70% of a project figured out, he’d rather start coding than keep polishing the proposal. A working version gives him something to try, and he’d rather find out what he got wrong while it’s still easy to change.",
        "He’s strongest at building interfaces with React and draws on a broad background in IT. He’s been writing a lot of Python lately, but TypeScript is still his favorite language and VS Code is his editor of choice. He’s working on becoming a better programmer and software architect and learning how AI fits into everyday life.",
      ],
    },
    {
      heading: "Outside of work",
      paragraphs: [
        "Back in the Ozarks, Devin loves hiking and getting out on the water to swim, fish or go boating. He enjoys traveling and exploring new places, and he’s learning photography.",
        "He’s a big Star Wars fan, keeps up with comic book movies and shows, and loves a game of chess. His favorite fantasy series are A Song of Ice and Fire, The Stormlight Archive and A Court of Thorns and Roses.",
      ],
    },
  ],
  links: {
    github: "https://github.com/devinhaynes",
    linkedin: "https://www.linkedin.com/in/devin-haynes/",
  },
  skills: [
    { topic: "Web Development", tools: ["React", "Next.js", "TypeScript", "Python", "Tailwind CSS", "Node.js", "Express"] },
    { topic: "Cloud & Infrastructure", tools: ["AWS", "Docker", "Terraform", "CI/CD", "Azure", "Vercel"] },
    { topic: "Development Tools", tools: ["Git", "VS Code", "REST APIs"] },
  ],
  business: {
    name: "Tidal Sites",
    role: "Founder",
    dates: "Founded April 2019",
    summary: "Devin started Tidal Sites as a hobby to get better at building websites. He decided to take it seriously enough to form an LLC and went on to build websites and web applications for clients. Tidal Sites is currently on hiatus and is not accepting new clients.",
  },
  experience: [
    {
      name: "Impera LLC",
      role: "Cloud Developer (contract)",
      dates: "October 2025 – February 2026",
      summary: "Built an insurance chatbot prototype, redesigned the AI backend, and improved monitoring and performance for a financial institution.",
    },
    {
      name: "Huntington Ingalls Industries",
      role: "Software Engineer",
      dates: "January 2024 – October 2024",
      summary: "Developed React mission control interfaces for autonomous maritime vessels and integrated image recognition data into dashboards.",
    },
    {
      name: "Decisions LLC",
      role: "Product Engineer",
      dates: "February 2023 – October 2023",
      summary: "Built an application marketplace and connected React interfaces to .NET services and third-party APIs.",
    },
    {
      name: "NU Borders LLC",
      role: "Full-Stack Software Developer",
      dates: "January 2022 – August 2022",
      summary: "Developed features across a MongoDB, Express, React and Node.js application and containerized backend services with Docker.",
    },
    {
      name: "United States Department of State",
      role: "Full-Stack Developer",
      dates: "September 2019 – September 2021",
      summary: "Modernized a PHP application with PostgreSQL, Express, React and Node.js and supported production releases.",
    },
    {
      name: "United States Navy",
      role: "Information Systems Technician",
      dates: "November 2009 – September 2017",
      summary: "Maintained Linux and Windows servers, networks and communications infrastructure for naval operations.",
    },
  ],
  projects: [
    {
      name: "Clara AI Assistant",
      category: "AI prototype",
      summary: "Designed a chatbot framework with conversation workflows that can be customized for different businesses.",
    },
    {
      name: "FoursquareCalc",
      category: "Real estate application",
      summary: "Built a JavaScript calculator that helps real estate investors estimate potential return on investment.",
    },
    {
      name: "devinhaynes.com",
      category: "Conversational portfolio",
      summary: "Built this Next.js portfolio so visitors can explore Devin’s work through conversation or browse the pages directly.",
    },
    {
      name: "Olokun LLC",
      category: "Government contracting",
      image: "olokun-web.webp",
      summary: "Designed and deployed a Next.js website with custom graphics for a contractor providing engineering, IT and logistics services to Navy customers.",
    },
    {
      name: "Alysons Towing (formerly AtoB Towing)",
      category: "Towing",
      image: "atob-web-min.png",
      summary: "Built a React website with a location-based map to help drivers request towing service.",
    },
    {
      name: "Concrecal Proyectos e Ingeniería",
      category: "Construction / Concrete",
      image: "concrecal-web-min.png",
      summary: "Developed a React website and redesigned the logo for a concrete engineering company in the Dominican Republic.",
    },
    {
      name: "D.W. Builders",
      category: "Construction",
      image: "dwbuilders-web.png",
      summary: "Built an HTML, CSS and JavaScript website to help potential customers find and contact a local general contractor.",
    },
    {
      name: "Prosoft Engineering",
      category: "Government IT services",
      image: "prosoft-web-min.png",
      summary: "Developed and deployed a React website presenting the company’s IT services to government agencies.",
    },
    {
      name: "Harts Holler Graphics",
      category: "Printing and graphics",
      image: "hartshollergraphics-web-min.png",
      summary: "Built a React website showcasing a local print and decal company’s products and services.",
    },
    {
      name: "XPRT Home Services",
      category: "Construction / Renovation",
      image: "xprt-web-min.png",
      summary: "Built a React website for a home renovation and construction business in the Dominican Republic.",
    },
  ],
  articles: [],
};
