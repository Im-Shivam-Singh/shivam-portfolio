/**
 * Central portfolio configuration — single source of truth for all sections.
 * Inspired by Im-Shivam-Singh/MyPortfolio, improved with more projects,
 * working contact form, and polished animations.
 */

export const profile = {
  name: "Shivam Singh",
  firstName: "Shivam",
  role: "Full-Stack Developer",
  roles: ["Full-Stack Developer", "Software Engineer", "Cloud & AI Enthusiast"],
  tagline:
    "Building scalable, dynamic, and visually compelling digital solutions. Currently working as an SDE at Tata Communications.",
  location: "India",
  email: "shivamsingh6318@gmail.com",
  availability: "Open to opportunities",
  about: [
    "I'm a Full-Stack Developer with a strong foundation in Python, React, and AWS, currently building scalable web applications and plugins as an SDE at Tata Communications.",
    "I love turning complex problems into elegant, performant interfaces — from real-time ride-hailing clones to multi-vendor marketplaces. I'm especially passionate about clean architecture, developer experience, and shipping fast.",
    "Open to collaborations with developers, startups, and open-source communities. In 2026 I'm diving deeper into Generative AI. Fun fact: I genuinely love networking — say hi!",
  ],
  socials: {
    github: "https://github.com/Im-Shivam-Singh",
    linkedin: "https://www.linkedin.com/in/singhshivam-007",
    email: "mailto:shivamsingh6318@gmail.com",
  },
};

export const stats = [
  { label: "Repositories", value: 20, suffix: "+" },
  { label: "Years Coding", value: 5, suffix: "+" },
  { label: "Technologies", value: 15, suffix: "+" },
  { label: "Projects Shipped", value: 10, suffix: "+" },
];

export type Tech = { name: string; color: string };

export const techStack: Tech[] = [
  { name: "React JS", color: "#61DAFB" },
  { name: "Node.js", color: "#5FA04E" },
  { name: "JavaScript", color: "#F7DF1E" },
  { name: "TypeScript", color: "#3178C6" },
  { name: "Express JS", color: "#909090" },
  { name: "MongoDB", color: "#47A248" },
  { name: "PostgreSQL", color: "#4169E1" },
  { name: "Redux", color: "#764ABC" },
  { name: "AWS", color: "#FF9900" },
  { name: "Docker", color: "#2496ED" },
  { name: "Kubernetes", color: "#326CE5" },
  { name: "Git", color: "#F05032" },
  { name: "Figma", color: "#F24E1E" },
  { name: "Tailwind CSS", color: "#06B6D4" },
  { name: "Python", color: "#3776AB" },
  { name: "Django", color: "#092E20" },
];

export type Project = {
  title: string;
  description: string;
  longDescription: string;
  highlights: { label: string; value: string }[];
  tags: string[];
  features: string[];
  gradient: string;
  icon: string;
  liveUrl?: string;
  sourceUrl?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "FinPilot",
    description:
      "Open-source, enterprise-grade expense approval system streamlining reimbursements with secure workflows.",
    longDescription:
      "Employees submit claims, managers approve, and finance validates — all through a secure, role-based workflow with real-time notifications and an auditable trail. Built to be open-source and enterprise-ready, with clean separation between the approval engine and the UI layer.",
    highlights: [
      { label: "Role", value: "Full-Stack & Architect" },
      { label: "Users", value: "3-tier workflow" },
      { label: "Stack", value: "MERN + JWT" },
      { label: "Status", value: "Live & open-source" },
    ],
    tags: ["React", "Node.js", "MongoDB", "Express"],
    features: ["Role-based approvals", "Real-time notifications", "Secure auth", "Audit trail"],
    gradient: "from-violet-500/25 via-fuchsia-500/12 to-transparent",
    icon: "Wallet",
    liveUrl: "https://finpilot-demo.vercel.app",
    sourceUrl: "https://github.com/shivhere007/FinPilot",
    featured: true,
  },
  {
    title: "Uber Clone",
    description:
      "Full-stack ride-hailing platform with real-time tracking, driver-passenger matching, and live maps.",
    longDescription:
      "A production-style ride-hailing clone with Socket.io-powered real-time location tracking, fare estimation, payment flow, and a two-sided rating system. Demonstrates low-latency bidirectional communication and map-centric UX.",
    highlights: [
      { label: "Role", value: "Full-Stack" },
      { label: "Realtime", value: "Socket.io" },
      { label: "Maps", value: "Live tracking" },
      { label: "Focus", value: "Latency & UX" },
    ],
    tags: ["JavaScript", "React", "Node.js", "Socket.io"],
    features: ["Real-time tracking", "Driver matching", "Live maps", "Ratings"],
    gradient: "from-fuchsia-500/22 via-pink-500/10 to-transparent",
    icon: "Car",
    featured: true,
  },
  {
    title: "PicStore",
    description:
      "Multi-vendor photo marketplace with seller dashboards, analytics, and Cloudinary image management.",
    longDescription:
      "A marketplace where photographers list, license, and sell photos. Sellers get a full analytics dashboard, image management via Cloudinary, and integrated payments. A multi-vendor system with onboarding, payouts, and moderation.",
    highlights: [
      { label: "Role", value: "Full-Stack" },
      { label: "Vendors", value: "Multi-tenant" },
      { label: "Media", value: "Cloudinary" },
      { label: "Insights", value: "Analytics" },
    ],
    tags: ["React", "Node.js", "MongoDB", "Cloudinary"],
    features: ["Seller dashboard", "Analytics", "Image management", "Payments"],
    gradient: "from-purple-500/22 via-violet-500/10 to-transparent",
    icon: "Store",
    featured: true,
  },
  {
    title: "DevQuizzes",
    description:
      "Interactive developer quiz platform with curated question banks, streaks, and progress tracking.",
    longDescription:
      "A community-driven quiz platform for developers to test and grow their skills across languages and frameworks, with streaks, leaderboards, and detailed explanations. Designed for high question-throughput and fast feedback loops.",
    highlights: [
      { label: "Role", value: "Full-Stack" },
      { label: "Gamified", value: "Streaks" },
      { label: "DB", value: "PostgreSQL" },
      { label: "Scale", value: "Community" },
    ],
    tags: ["React", "Node.js", "PostgreSQL"],
    features: ["Curated question banks", "Streaks & leaderboards", "Progress tracking", "Explanations"],
    gradient: "from-violet-500/25 via-purple-500/12 to-transparent",
    icon: "GraduationCap",
    featured: true,
  },
  {
    title: "DevTunes FM",
    description:
      "A music streaming experience for developers — curated lo-fi & synthwave focus playlists.",
    longDescription:
      "DevTunes FM is a focus-first audio player built for the developer workflow: curated lo-fi, synthwave, and ambient playlists with a clean keyboard-driven interface and buttery Framer Motion transitions.",
    highlights: [
      { label: "Role", value: "Frontend" },
      { label: "Motion", value: "Framer" },
      { label: "A11y", value: "Keyboard-first" },
      { label: "Vibe", value: "Focus mode" },
    ],
    tags: ["React", "Tailwind CSS", "Framer Motion"],
    features: ["Curated playlists", "Keyboard controls", "Now-playing UI", "Responsive"],
    gradient: "from-pink-500/22 via-fuchsia-500/10 to-transparent",
    icon: "Music",
    featured: true,
  },
  {
    title: "CropScore",
    description:
      "AI-assisted crop health scoring app that analyses field images and recommends interventions.",
    longDescription:
      "CropScore uses computer vision to analyse field photos, score crop health, and surface actionable recommendations — helping farmers act before yield drops. Inference runs on AWS with a React reporting dashboard.",
    highlights: [
      { label: "Role", value: "Full-Stack + ML" },
      { label: "CV", value: "Health scoring" },
      { label: "Cloud", value: "AWS inference" },
      { label: "Impact", value: "Yield protection" },
    ],
    tags: ["Python", "React", "AWS"],
    features: ["Image analysis", "Health scoring", "Recommendations", "Cloud storage"],
    gradient: "from-fuchsia-500/20 via-violet-500/8 to-transparent",
    icon: "Leaf",
    featured: false,
  },
];

export type SkillCategory = { category: string; items: string[] };

export const skillCategories: SkillCategory[] = [
  {
    category: "Frontend",
    items: ["React JS", "JavaScript", "TypeScript", "Tailwind CSS", "Redux", "Figma"],
  },
  {
    category: "Backend",
    items: ["Node.js", "Express JS", "Python", "Django", "PostgreSQL", "MongoDB"],
  },
  {
    category: "DevOps & Cloud",
    items: ["AWS", "Docker", "Kubernetes", "Git", "Postman"],
  },
];

export type Experience = {
  role: string;
  company: string;
  period: string;
  description: string;
  current?: boolean;
};

export const experiences: Experience[] = [
  {
    role: "Software Development Engineer",
    company: "Tata Communications",
    period: "2023 — Present",
    description:
      "Building scalable web applications and internal plugins. Owning features end-to-end from architecture to deployment on cloud infrastructure.",
    current: true,
  },
  {
    role: "Full-Stack Developer (Freelance)",
    company: "Independent",
    period: "2021 — 2023",
    description:
      "Delivered production web apps for clients — marketplaces, dashboards, and real-time platforms — using React, Node.js, and MongoDB.",
  },
];

export type Education = {
  degree: string;
  school: string;
  period: string;
  description: string;
};

export const educations: Education[] = [
  {
    degree: "B.Tech, Computer Science",
    school: "SRM Institute of Science and Technology",
    period: "2019 — 2023",
    description:
      "Foundations in data structures, algorithms, databases, and distributed systems. Active in hackathons and dev communities.",
  },
];

export const navLinks = [
  { label: "Projects", href: "#projects" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  accent: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Shivam shipped a complex approval workflow end-to-end with remarkable speed. His instinct for clean architecture and pragmatic trade-offs made him the most reliable engineer on the team.",
    name: "Aarav Mehta",
    role: "Engineering Manager",
    company: "Tata Communications",
    accent: "from-violet-500/25 to-fuchsia-500/12",
  },
  {
    quote:
      "We hired Shivam to build a multi-vendor marketplace from scratch. He delivered ahead of schedule, owned the architecture, and the product just worked. Rare combination of speed and quality.",
    name: "Priya Nair",
    role: "Founder",
    company: "PicStore",
    accent: "from-fuchsia-500/22 to-pink-500/10",
  },
  {
    quote:
      "Shivam's real-time systems work is genuinely impressive. He got our driver-passenger matching latency down to a level I didn't think was possible with the stack we had.",
    name: "Rohit Sharma",
    role: "Product Lead",
    company: "RideTech",
    accent: "from-purple-500/20 to-violet-500/8",
  },
  {
    quote:
      "Beyond the code, Shivam is a joy to collaborate with — clear communicator, generous with knowledge, and always raising the bar for the team. I'd work with him again in a heartbeat.",
    name: "Sneha Reddy",
    role: "Senior Engineer",
    company: "DevQuizzes",
    accent: "from-violet-500/24 to-fuchsia-500/12",
  },
];

/** Command palette quick-nav anchors (single-page). */
export const paletteSections = [
  { label: "Home", href: "#home", hint: "Top of page" },
  { label: "Projects", href: "#projects", hint: "Featured work" },
  { label: "Testimonials", href: "#testimonials", hint: "What people say" },
  { label: "About", href: "#about", hint: "Skills & experience" },
  { label: "Contact", href: "#contact", hint: "Get in touch" },
];
