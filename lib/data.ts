import type { LucideIcon } from "lucide-react";
import { Mail, Linkedin, Github, MapPin } from "lucide-react";
import type { IconType } from "react-icons";
import {
  SiHtml5,
  SiCss3,
  SiTailwindcss,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNodedotjs,
  SiNextdotjs,
  SiSupabase,
  SiPostgresql,
  SiPython,
  SiGit,
  SiGithub,
} from "react-icons/si";

// ============================================
// Types
// ============================================

export interface Project {
  id: number;
  title: string;
  description: string;
  // Screenshots for the device stack: 16:10, 4:5 and 9:16
  screens: { desktop: string; tablet: string; phone: string };
  url: string;
  technologies: string[];
}

export interface Skill {
  icon: IconType;
  name: string;
}

export interface Experience {
  id: number;
  year: string;
  title: string;
  company: string;
  description: string;
  technologies: string[];
}

export interface Contact {
  icon: LucideIcon;
  title: string;
  value: string;
  href?: string;
}

// ============================================
// Projects Data
// ============================================

// Oldest first: the Works page shows them in reverse
export const projects: Project[] = [
  {
    id: 1,
    title: "Magna Pizza Narni",
    description: "Website for local pizzeria with menu",
    screens: {
      desktop: "/works/magna-pizza-narni-desktop.jpg",
      tablet: "/works/magna-pizza-narni-tablet.jpg",
      phone: "/works/magna-pizza-narni-phone.jpg",
    },
    url: "https://www.magnapizzanarni.com",
    technologies: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    id: 2,
    title: "Nuovo Centro Ricambi",
    description:
      "Restyling and refactoring website for commercial vehicle spare parts warehouse",
    screens: {
      desktop: "/works/nuovo-centro-ricambi-desktop.jpg",
      tablet: "/works/nuovo-centro-ricambi-tablet.jpg",
      phone: "/works/nuovo-centro-ricambi-phone.jpg",
    },
    url: "https://nuovocentroricambi.vercel.app",
    technologies: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    id: 3,
    title: "Caffè Millennium",
    description:
      "Restyling and refactoring website for local bar with menu and events",
    screens: {
      desktop: "/works/caffe-millennium-desktop.jpg",
      tablet: "/works/caffe-millennium-tablet.jpg",
      phone: "/works/caffe-millennium-phone.jpg",
    },
    url: "https://caffemillennium.vercel.app",
    technologies: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    id: 4,
    title: "Memorie al cuore d'inchiostro",
    description:
      "Personal blog with thoughts, stories, photographs and drawings, managed by its author from a private admin area.",
    screens: {
      desktop: "/works/memorie-al-cuore-desktop.jpg",
      tablet: "/works/memorie-al-cuore-tablet.jpg",
      phone: "/works/memorie-al-cuore-phone.jpg",
    },
    url: "https://memoriealcuoredinchiostro.it",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
  {
    id: 5,
    title: "MovieApp",
    description:
      "App database for movies and series. User management, favorites and watchlists. Real-time updates via Supabase Realtime.",
    screens: {
      desktop: "/works/movieapp-desktop.jpg",
      tablet: "/works/movieapp-tablet.jpg",
      phone: "/works/movieapp-phone.jpg",
    },
    url: "https://movieapp.it",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
  {
    id: 6,
    title: "Torneo ASD Piantone",
    description:
      "Futsal tournament app with results, standings, top scorers, disciplinary records and photo gallery. Real-time updates via Supabase Realtime.",
    screens: {
      desktop: "/works/torneo-asd-piantone-desktop.jpg",
      tablet: "/works/torneo-asd-piantone-tablet.jpg",
      phone: "/works/torneo-asd-piantone-phone.jpg",
    },
    url: "https://www.torneoasdpiantone.it",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
];

// ============================================
// Skills Data
// ============================================

// Main stack first, then backend and data, the basics, tools
export const skills: Skill[] = [
  { icon: SiNextdotjs, name: "Next.js" },
  { icon: SiReact, name: "React" },
  { icon: SiTypescript, name: "TypeScript" },
  { icon: SiJavascript, name: "JavaScript" },
  { icon: SiTailwindcss, name: "Tailwind" },
  { icon: SiNodedotjs, name: "Node.js" },
  { icon: SiPython, name: "Python" },
  { icon: SiSupabase, name: "Supabase" },
  { icon: SiPostgresql, name: "PostgreSQL" },
  { icon: SiHtml5, name: "HTML" },
  { icon: SiCss3, name: "CSS" },
  { icon: SiGit, name: "Git" },
  { icon: SiGithub, name: "GitHub" },
];

// ============================================
// Experience Data
// ============================================

// Oldest first: the Experience page shows them in reverse
export const experiences: Experience[] = [
  {
    id: 1,
    year: "2000 - 2014",
    title: "Bar Owner & Full Stack Web Developer",
    company: "Bar Millennium s.n.c.",
    description:
      "Design, development, and maintenance of the company website built with HTML, CSS, JavaScript, PHP and MySQL, frontend and backend management.",
    technologies: ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
  },
  {
    id: 2,
    year: "2016 - 2024",
    title: "Frontend Developer & Warehouse Manager",
    company: "Nuovo Centro Ricambi s.r.l.s.",
    description:
      "Design, development and maintenance of the website, built using HTML, CSS and JavaScript, focused on clarity and usability. In parallel, Warehouse and spare parts sales manager, responsible for inventory management, customer support and sales operations.",
    technologies: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: 3,
    year: "2025 - Present",
    title: "Frontend Developer Freelance",
    company: "Pizza D'Italia s.r.l.s.",
    description:
      "Design, development and maintenance of the website. Responsive and mobile-first application built with Next.js, TypeScript and Tailwind CSS. Optimized for performance, SEO and usability, featuring a modern layout and intuitive navigation.",
    technologies: ["Next.js", "TypeScript", "Tailwind"],
  },
  {
    id: 4,
    year: "2026 - Present",
    title: "Full Stack Developer",
    company: "Memorie al cuore d'inchiostro",
    description:
      "Design and development of a personal blog for thoughts, stories, photographs and drawings. Image galleries, article pages and a private admin area to publish content without touching the code.",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
  {
    id: 5,
    year: "2026 - Present",
    title: "Full Stack Developer",
    company: "MovieApp - Personal Project",
    description:
      "Design, development and maintenance of a movie and series tracking app. User management, favorites and watchlists. Real-time updates via Supabase Realtime.",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
  {
    id: 6,
    year: "2026 - Present",
    title: "Full Stack Developer",
    company: "A.S.D. Circolo il Piantone",
    description:
      "Design and development of the web app for the club's futsal tournament. Results, group standings, top scorers, disciplinary records, teams and photo gallery, with real-time updates via Supabase Realtime.",
    technologies: ["Next.js", "TypeScript", "Tailwind", "Supabase"],
  },
];

// ============================================
// Contacts Data
// ============================================

export const contacts: Contact[] = [
  {
    icon: Mail,
    title: "Email",
    value: "mail@simonemassaccesi.it",
    href: "mailto:mail@simonemassaccesi.it",
  },
  {
    icon: Linkedin,
    title: "Linkedin",
    value: "simonemassaccesi",
    href: "https://linkedin.com/in/simonemassaccesi",
  },
  {
    icon: Github,
    title: "GitHub",
    value: "simonemassaccesi",
    href: "https://github.com/simonemassaccesi",
  },
  {
    icon: MapPin,
    title: "Location",
    value: "Narni, Italy",
  },
];

// ============================================
// Fixed Phrases
// ============================================

export const SITE_ROLE = "Web Developer";
export const SITE_VERSION = "Portfolio v2.0";

// Used on the home page and on the Skills page
export const INTRO_TEXT =
  "Self-taught web developer building full-stack apps with Next.js, TypeScript and PostgreSQL. Lately I've been running AI models on my own hardware, automating workflows with n8n and Docker, and directing AI coding agents. Always learning, from Harvard's CS50 to Python.";

export const WORKS_SUBTITLE = "My recent projects";

export const EXPERIENCE_SUBTITLE = "My professional journey";

export const CONTACT_HEADING = "Let's work together";

export const AVAILABLE_FOR_WORK_TITLE = "Available For Work";

export const AVAILABLE_FOR_WORK_TEXT =
  "Currently open to freelance projects and full-time opportunities.";
