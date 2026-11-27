// ─────────────────────────────────────────────────────────────
// All the words on the site live here. Edit this file to update
// your copy, projects and contact details.
// Wrap a word in *asterisks* to colour it acid yellow.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Justin Diango",
  location: "Dubai, UAE",
  email: "justindiango@gmail.com",
  whatsapp: {
    display: "+971 58 688 7826",
    link: "https://wa.me/971586887826",
  },
  portrait: "/images/justin-hd.webp",
  socials: [
    { name: "Facebook", href: "https://www.facebook.com/jdiango" },
    { name: "Instagram", href: "https://www.instagram.com/justindiango" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/justindiango/" },
  ],
};

export const hero = {
  // One item per line.
  // *word* = acid yellow, electrocuted every 2 seconds.
  headline: ["Built to", "make an", "*impact.*"],
  sub: "Let's Make It Happen.",
  primaryCta: { label: "See the work", href: "#work" },
  secondaryCta: { label: "Let's talk", href: "#contact" },
};

export const intro = {
  statement: "A business mindset. A passion for building. Cebu-born, *Dubai-based.*",
  stackLabel: "Built with",
  // Names must match lib/logos.ts (names without a logo show as text).
  stack: [
    "Claude Code",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "GSAP",
    "Node.js",
    "JSON",
    "GitHub",
    "VS Code",
    "Vercel",
  ],
};

export type Project = {
  name: string;
  category: string;
  location: string;
  /** Short line under the name. */
  summary: string;
  /** Screenshot in public/work/ (shown on the card and while the live preview loads). */
  image?: string;
  /** Address of the live site: opened as a real, scrollable preview in the popup. Leave out for private tools. */
  live?: string;
  /** "Visit site" link, optional. */
  url?: string;
  /** e.g. 10 → "Live in 10 days". Optional. */
  liveInDays?: number;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    name: "Titan Technologies",
    category: "Technology Company",
    location: "Cebu, Philippines",
    summary: "A sharp, credible page built to present its services and win new business.",
    image: "/work/titan-technologies.jpg",
    live: "https://justindiango-hype.github.io/titan-tech/",
    featured: true,
  },
  {
    name: "Stats Hub",
    category: "Internal Team Dashboard",
    location: "Dubai, UAE",
    summary: "Where the team logs and tracks company stats. Private, so the numbers are blurred.",
    image: "/work/stats-hub.jpg",
  },
  {
    name: "Beacon UAE",
    category: "Company Setup & Corporate Services",
    location: "Business Bay, Dubai",
    summary: "Business setup, visas, PRO and tax, told as one clear path from idea to licence.",
    image: "/work/beacon-uae.jpg",
    live: "https://justindiango-hype.github.io/beacon-uae-website/",
  },
  {
    name: "Christian Lawas",
    category: "Photographer Portfolio",
    location: "Dubai, UAE",
    summary: "Weddings, maternity, portraits, real estate and events.",
    image: "/work/christian-lawas.jpg",
    live: "https://justindiango-hype.github.io/christianlawas/",
  },
  {
    name: "Beacon PRO Services",
    category: "Monthly PRO & Government Admin",
    location: "Dubai, UAE",
    summary: "Faster approvals, zero paperwork hassle.",
    image: "/work/beacon-pro-services.jpg",
    live: "https://justindiango-hype.github.io/pro-website/",
  },
  {
    name: "Emirates Business Club",
    category: "Private Founders' Network",
    location: "Global",
    summary: "From every continent, one meeting point.",
    image: "/work/emirates-business-club.jpg",
    live: "https://justinbeacon.github.io/emiratesbusinessclub/",
  },
  {
    name: "Golden Visa For You",
    category: "UAE Golden Visa Services",
    location: "Dubai, UAE",
    summary: "Dubai property Golden Visa in 72 hours.",
    image: "/work/golden-visa-for-you.jpg",
    live: "https://justindiango-hype.github.io/goldenvisa/",
  },
  {
    name: "Drive Zone Auto Main",
    category: "Chassis Repair & Frame Alignment",
    location: "Sharjah, UAE",
    summary: "Clear services, trust signals and booking in a tap.",
    image: "/work/drive-zone-auto-main.jpg",
    live: "https://justindiango-hype.github.io/drive-zone-website/",
  },
];

export const work = {
  label: "Selected work",
  sub: "Landing pages for businesses around the world: company setup, real estate, automotive, visas, premium memberships and more.",
  title: "*Proof.*",
  year: "2026 projects",
};

export const contact = {
  title: "Let's *talk.*",
  sub: "Tell me what you're launching. I usually reply within a day.",
};
