import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Building2,
  Compass,
  Eye,
  Layers,
  ListChecks,
  Quote,
  Sparkles,
} from "lucide-react";
import { FOUNDER_PROFILE } from "@/config/founder";
import { buildOpenGraph, toAbsoluteUrl, toHomeRootUrl } from "@/lib/seo/config";
import { loadPublicCurriculum } from "@/lib/supabase/serverCurriculum";
import { NINE_MAIN_CURRICULUM_GROUPS } from "@/domain/curriculumHierarchy";
import { JsonLd } from "@/components/seo/JsonLd";
import { FounderPortrait } from "@/components/about/FounderPortrait";

export const metadata: Metadata = {
  title: "About GrabDSA & Founder Mohd Sarfraz Saifi",
  description:
    "Learn what GrabDSA is, why it exists, how students use its pattern-first curriculum and company-wise practice, and meet founder Mohd Sarfraz Saifi.",
  alternates: { canonical: "/about" },
  openGraph: buildOpenGraph({
    title: "About GrabDSA & Founder | GrabDSA",
    description:
      "Structured DSA curriculum, blind pattern recognition, company-wise coding practice, and personal progress archive.",
    url: toAbsoluteUrl("/about"),
  }),
};

const LEARNING_STEPS = [
  { step: "Step 1", title: "Explore a DSA topic", detail: "Start with one of the 9 core data structure and algorithm tracks." },
  { step: "Step 2", title: "Understand its patterns", detail: "See how problems inside that topic group into reusable solving blueprints." },
  { step: "Step 3", title: "Learn concepts & visualisations", detail: "Read intuitions, C++17 templates, edge cases, and step-by-step interactive visualizers." },
  { step: "Step 4", title: "Test pattern recognition", detail: "Diagnose blind problem scenarios before opening coding editors." },
  { step: "Step 5", title: "Practise coding problems", detail: "Solve curated LeetCode, Codeforces, and GeeksforGeeks problems." },
  { step: "Step 6", title: "Prepare company-wise", detail: "Filter verified and reported company question collections in Practice." },
  { step: "Step 7", title: "Track progress & notes", detail: "Revisit solved problems, approaches, code, and spaced revision queues." },
];

const CORE_FEATURES = [
  {
    icon: Layers,
    title: "Structured DSA Curriculum",
    body: "Organises Data Structures and Algorithms into nine core areas and ~48 reusable solving patterns with clear intuitions and C++ templates.",
    href: "/topics",
    cta: "Explore Topics",
  },
  {
    icon: Compass,
    title: "Pattern Recognition",
    body: "A blind MCQ training mode that teaches you to spot the right algorithmic pattern from problem statements and constraints alone.",
    href: "/pattern-recognition",
    cta: "Try Recognition",
  },
  {
    icon: ListChecks,
    title: "Curated Question Bank",
    body: "Brings together curated practice problems from LeetCode, Codeforces, and GeeksforGeeks while linking directly back to original problem sources.",
    href: "/questions",
    cta: "Browse Bank",
  },
  {
    icon: Building2,
    title: "Company-Wise Practice",
    body: "Select target companies such as Google, Amazon, or Microsoft to filter associated questions with transparent evidence classifications.",
    href: "/practice",
    cta: "Open Practice",
  },
  {
    icon: BookmarkCheck,
    title: "Personal Progress & Notes",
    body: "Track solved and attempted problems, log mistake notes, store personal approaches and solutions, monitor mastery, and schedule revisions.",
    href: "/my-learning/solved",
    cta: "Solved Library",
  },
  {
    icon: Eye,
    title: "Interactive Visualisations",
    body: "Step through array pointers, sliding windows, stacks, queues, trees, graphs, and DP tables visually rather than reading walls of text.",
    href: "/topics/arrays",
    cta: "View Visualisers",
  },
];

function PortfolioColorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <defs>
        <linearGradient id="portfolio-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#C26D2D" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#portfolio-grad)" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M2.6 9.5h18.8M2.6 14.5h18.8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LinkedInColorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="5" fill="#0A66C2" />
      <path
        fill="#FFFFFF"
        d="M7.6 9.6H5.2v9.2h2.4V9.6zm-1.2-3.9a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM18.8 13.4c0-2.5-1.3-4.1-3.5-4.1-1.5 0-2.3.8-2.7 1.5V9.6h-2.4v9.2h2.4v-4.8c0-1.3.7-2.2 1.8-2.2 1 0 1.6.7 1.6 2.2v4.8h2.8v-5.4z"
      />
    </svg>
  );
}

function InstagramColorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="35%" stopColor="#DD2A7B" />
          <stop offset="70%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
      <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="16.4" cy="7.6" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

function YouTubeColorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
      <path d="M10 9.1l5.6 2.9-5.6 2.9V9.1z" fill="#FFFFFF" />
    </svg>
  );
}

export default async function AboutPage() {
  const { topics, patterns, questionCount } = await loadPublicCurriculum();
  const socialLinks = [
    FOUNDER_PROFILE.portfolioUrl
      ? { label: `${FOUNDER_PROFILE.name} Portfolio`, href: FOUNDER_PROFILE.portfolioUrl, Icon: PortfolioColorIcon, name: "Portfolio" }
      : null,
    FOUNDER_PROFILE.linkedinUrl
      ? { label: `${FOUNDER_PROFILE.name} on LinkedIn`, href: FOUNDER_PROFILE.linkedinUrl, Icon: LinkedInColorIcon, name: "LinkedIn" }
      : null,
    FOUNDER_PROFILE.instagramUrl
      ? { label: `${FOUNDER_PROFILE.name} on Instagram`, href: FOUNDER_PROFILE.instagramUrl, Icon: InstagramColorIcon, name: "Instagram" }
      : null,
    FOUNDER_PROFILE.youtubeUrl
      ? { label: `${FOUNDER_PROFILE.name} on YouTube`, href: FOUNDER_PROFILE.youtubeUrl, Icon: YouTubeColorIcon, name: "YouTube" }
      : null,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="space-y-10 pb-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${toAbsoluteUrl("/about")}#aboutpage`,
          name: "About GrabDSA",
          url: toAbsoluteUrl("/about"),
          description:
            "Structured Data Structures and Algorithms learning and technical interview preparation platform created by Mohd Sarfraz Saifi.",
          isPartOf: {
            "@id": `${toHomeRootUrl()}#website`,
          },
          publisher: {
            "@id": `${toHomeRootUrl()}#organization`,
          },
          mainEntity: {
            "@type": "Person",
            name: FOUNDER_PROFILE.name,
            ...(FOUNDER_PROFILE.portfolioUrl ? { url: FOUNDER_PROFILE.portfolioUrl } : {}),
            sameAs: [
              FOUNDER_PROFILE.portfolioUrl,
              FOUNDER_PROFILE.linkedinUrl,
              FOUNDER_PROFILE.instagramUrl,
              FOUNDER_PROFILE.youtubeUrl,
            ].filter((u): u is string => Boolean(u)),
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: toAbsoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "About GrabDSA", item: toAbsoluteUrl("/about") },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--text)]">
          Home
        </Link>{" "}
        / <span className="text-[var(--text)]">About GrabDSA</span>
      </nav>

      {/* Hero / What is GrabDSA */}
      <header className="surface-panel rounded-[14px] p-6 sm:p-8 lg:p-10">
        <p className="font-mono text-xs text-[var(--accent-secondary)]">About GrabDSA</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-[var(--text)] sm:text-5xl">
          What is GrabDSA?
        </h1>
        <div className="mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          <p>
            GrabDSA is a structured Data Structures and Algorithms learning and interview preparation
            platform designed to help students understand problem-solving patterns, practise coding
            questions, and prepare for technical interviews.
          </p>
          <p>
            Instead of treating DSA as an endless collection of unrelated problems, GrabDSA organises
            learning across {NINE_MAIN_CURRICULUM_GROUPS.length} core areas, {topics.length} topics,{" "}
            {patterns.length} patterns, and {questionCount} problems so you can recognise the right
            approach, apply it, and improve through consistent practice.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/practice" className="btn-3d btn-3d-primary min-h-[44px] px-5 py-2.5 text-sm">
            <span>Start Company Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/topics" className="btn-3d btn-3d-secondary min-h-[44px] px-5 py-2.5 text-sm">
            <BookOpen className="h-4 w-4" />
            <span>Explore Topics</span>
          </Link>
        </div>
      </header>

      {/* Why GrabDSA Exists + Vision & Mission */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel rounded-[12px] p-6 lg:col-span-7">
          <h2 className="font-serif text-2xl text-[var(--text)]">Why GrabDSA exists</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Learning algorithms shouldn&apos;t feel like memorising hundreds of disconnected editorials.
            GrabDSA addresses five common bottlenecks students run into:
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--text)]">
            <li className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>Solving problems blindly without recognising which underlying pattern is being tested.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>Collecting spreadsheets of links without building intuition for unfamiliar interview problems.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>Jumping between scattered tutorials, platforms, and disconnected practice lists.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>Losing track of personal notes, edge-case mistakes, and spaced revision schedules.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>Lacking a clean company-wise preparation view tailored to target technical interviews.</span>
            </li>
          </ul>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="surface-panel rounded-[12px] p-6">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Our Vision</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">
              &ldquo;To make DSA preparation more structured, understandable, and accessible by
              helping learners develop problem-solving intuition rather than simply memorising
              solutions.&rdquo;
            </p>
          </div>

          <div className="surface-panel rounded-[12px] p-6">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-secondary)]">
              <Compass className="h-3.5 w-3.5" />
              <span>Our Mission</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">
              &ldquo;To bring structured learning, pattern recognition, coding practice, and personal
              progress tracking into one accessible platform that helps students prepare more
              confidently for technical interviews.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl text-[var(--text)] sm:text-3xl">
          Core Features of GrabDSA
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="surface-panel flex flex-col justify-between rounded-[12px] p-5"
              >
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 font-serif text-lg text-[var(--text)]">{feat.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {feat.body}
                  </p>
                </div>
                <Link
                  href={feat.href}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>{feat.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* How to Use GrabDSA */}
      <section className="surface-panel rounded-[12px] p-5 sm:p-7">
        <h2 className="font-serif text-2xl text-[var(--text)]">How to use GrabDSA</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5"
            >
              <div className="font-mono text-[11px] font-semibold text-[var(--accent-secondary)]">
                {item.step}
              </div>
              <div className="mt-1 text-sm font-semibold text-[var(--text)]">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Meet the Founder */}
      <section
        aria-labelledby="founder-heading"
        className="surface-panel rounded-[14px] p-6 sm:p-8"
      >
        <p className="font-mono text-xs text-[var(--accent)]">Creator Profile</p>
        <h2 id="founder-heading" className="mt-1 font-serif text-2xl text-[var(--text)] sm:text-3xl">
          Meet the Founder
        </h2>

        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-start">
          <FounderPortrait
            src={FOUNDER_PROFILE.photo}
            alt={FOUNDER_PROFILE.photoAlt}
            initials={FOUNDER_PROFILE.initials}
          />

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h3 className="font-serif text-2xl text-[var(--text)]">{FOUNDER_PROFILE.name}</h3>
              <p className="mt-0.5 text-xs font-medium text-[var(--accent-secondary)] sm:text-sm">
                {FOUNDER_PROFILE.role}
              </p>
            </div>

            <div className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {FOUNDER_PROFILE.biography.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <blockquote className="flex gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm italic text-[var(--text)]">
              <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>&ldquo;{FOUNDER_PROFILE.message}&rdquo;</span>
            </blockquote>

            {socialLinks.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socialLinks.map(({ label, href, Icon, name }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="btn-3d btn-3d-secondary inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 text-xs font-medium"
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span>{name}</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
