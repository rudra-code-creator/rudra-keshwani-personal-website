"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { contact, profile } from "@/app/content";
import type { GithubProfile } from "@/lib/github-profile";

/** Snapshot of cursor.com/@rudra-code-creator (Dec 2026); the profile has no public API. */
const CURSOR_STATS = {
  agents: 457,
  tokens: "540.9M",
  longestAgent: "1.8h",
  currentStreakDays: 19,
};
const CURSOR_ACTIVITY_DAYS = 7 * 6;
const X_BIO = "The TIBER guy · Builder · Brisbane · Technology, Innovation, Business, Entrepreneurship, Research.";

function displayUrl(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?/, "www.").replace(/\/$/, "");
}

function handleFromUrl(href: string): string {
  return href.replace(/\/$/, "").split("/").pop() ?? "";
}

function ExternalIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

function WidgetWindow({
  title,
  url,
  href,
  children,
}: {
  title: string;
  url: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-hairline bg-surface-elevated shadow-[0_10px_30px_rgb(var(--color-canvas)/0.35)]">
      <header className="flex items-start justify-between gap-2 border-b border-hairline px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-caption-sm text-on-dark-mute">Title: {title}</p>
          <p className="truncate text-caption-sm text-on-dark">{url}</p>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} in a new tab`}
          className="focus-ring inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-on-dark-mute hover:bg-surface-card hover:text-on-dark"
        >
          <ExternalIcon />
        </a>
      </header>
      <div className="relative h-80 overflow-hidden">{children}</div>
    </article>
  );
}

function Headshot({ size, className }: { size: number; className?: string }) {
  return (
    <Image
      src={profile.headshotSrc}
      alt=""
      width={size}
      height={size}
      className={["rounded-full object-cover", className].filter(Boolean).join(" ")}
    />
  );
}

function CursorWidget() {
  const handle = handleFromUrl(contact.cursor);
  const activityDays = Array.from({ length: CURSOR_ACTIVITY_DAYS }, (_, day) => day >= CURSOR_ACTIVITY_DAYS - CURSOR_STATS.currentStreakDays);

  return (
    <WidgetWindow title={`${handle} | Cursor`} url={contact.cursor.replace(/^https?:\/\//, "")} href={contact.cursor}>
      <a
        href={contact.cursor}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring flex h-full flex-col bg-[#141414] text-left text-[#ededed]"
      >
        <div className="flex items-center gap-2 border-b border-[#262626] px-3 py-2">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
            <path d="M12 2.5 20.5 7.25v9.5L12 21.5 3.5 16.75v-9.5Z" />
            <path d="M3.5 7.25 12 12l8.5-4.75M12 12v9.5" />
          </svg>
          <span className="text-caption-sm font-semibold">Cursor</span>
        </div>
        <div className="flex items-center gap-3 px-4 pt-4">
          <Headshot size={44} className="h-11 w-11 rounded-md" />
          <div className="min-w-0">
            <p className="truncate text-body-sm-strong text-white">{profile.displayName}</p>
            <p className="truncate text-caption-sm text-[#8f8f8f]">{handle}</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 px-4">
          {[
            ["Agents", String(CURSOR_STATS.agents)],
            ["Tokens", CURSOR_STATS.tokens],
            ["Longest agent", CURSOR_STATS.longestAgent],
            ["Current streak", `${CURSOR_STATS.currentStreakDays}d`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-caption-sm text-[#8f8f8f]">{label}</dt>
              <dd className="text-body-sm-strong text-white">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 grid grid-flow-col grid-rows-7 justify-start gap-1 px-4" aria-hidden="true">
          {activityDays.map((active, day) => (
            <span key={day} className={`h-2 w-2 rounded-full ${active ? "bg-[#f54e00]" : "bg-[#2a2a2a]"}`} />
          ))}
        </div>
      </a>
    </WidgetWindow>
  );
}

function LinkedInWidget() {
  return (
    <WidgetWindow title="Profile | LinkedIn" url={displayUrl(contact.linkedin)} href={contact.linkedin}>
      <a
        href={contact.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring flex h-full flex-col bg-[#1b1f23] text-left text-[#e9e9e9]"
      >
        <div className="flex items-center gap-2 px-3 py-2">
          <Headshot size={24} className="h-6 w-6" />
          <span className="flex-1 rounded-sm bg-[#38434f] px-2 py-1 text-caption-sm text-[#b0b7bf]">Search</span>
        </div>
        <div className="relative h-16 shrink-0 bg-[#38434f]">
          <Image src={profile.heroCoverDarkSrc} alt="" fill sizes="320px" className="object-cover opacity-80" />
        </div>
        <div className="px-4">
          <Headshot size={72} className="relative -mt-9 h-[4.5rem] w-[4.5rem] border-4 border-[#1b1f23]" />
          <p className="mt-2 text-body-sm-strong text-white">
            {profile.displayName} {profile.tagline}
          </p>
          <p className="mt-1 line-clamp-3 text-caption-sm text-[#d0d4d8]">{profile.headline}</p>
          <p className="mt-2 text-caption-sm text-[#a8b0b8]">
            {profile.location} · <span className="text-[#71b7fb]">{profile.connections} connections</span>
          </p>
          <span className="mt-3 inline-flex rounded-full bg-[#71b7fb] px-4 py-1 text-caption-sm font-semibold text-[#1b1f23]">
            View profile
          </span>
        </div>
      </a>
    </WidgetWindow>
  );
}

function GithubWidget({ githubProfile }: { githubProfile: GithubProfile | null }) {
  const login = githubProfile?.login ?? handleFromUrl(contact.github);
  const name = githubProfile?.name ?? profile.displayName;

  return (
    <WidgetWindow title={`${login} (${name})`} url={displayUrl(contact.github)} href={contact.github}>
      <a
        href={contact.github}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring flex h-full flex-col bg-[#0d1117] text-left text-[#e6edf3]"
      >
        <div className="flex items-center gap-2 border-b border-[#30363d] px-3 py-2">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
            <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.7.11 2.5.33 1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
          </svg>
          <span className="truncate text-caption-md font-semibold">{login}</span>
        </div>
        <div className="border-b border-[#30363d] px-3">
          <span className="inline-block border-b-2 border-[#f78166] py-2 text-caption-sm font-semibold">Overview</span>
        </div>
        <div className="flex items-center gap-3 px-4 pt-4">
          <Headshot size={56} className="h-14 w-14 border border-[#30363d]" />
          <div className="min-w-0">
            <p className="truncate text-body-sm-strong text-white">{name}</p>
            <p className="truncate text-caption-sm text-[#8d96a0]">
              {login} · {profile.pronouns.toLowerCase()}
            </p>
          </div>
        </div>
        {githubProfile?.bio ? (
          <p className="mt-3 line-clamp-4 px-4 text-caption-sm text-[#e6edf3]">{githubProfile.bio}</p>
        ) : null}
        {githubProfile ? (
          <p className="mt-3 px-4 text-caption-sm text-[#8d96a0]">
            <span className="font-semibold text-[#e6edf3]">{githubProfile.followers}</span> followers ·{" "}
            <span className="font-semibold text-[#e6edf3]">{githubProfile.following}</span> following ·{" "}
            <span className="font-semibold text-[#e6edf3]">{githubProfile.publicRepos}</span> repos
          </p>
        ) : null}
        <span className="mx-4 mt-4 inline-flex justify-center rounded-md border border-[#30363d] bg-[#21262d] py-1 text-caption-sm font-semibold">
          Follow
        </span>
      </a>
    </WidgetWindow>
  );
}

function XWidget() {
  const handle = handleFromUrl(contact.twitter);

  return (
    <WidgetWindow title={`${profile.displayName} (@${handle}) / X`} url={displayUrl(contact.twitter)} href={contact.twitter}>
      <a
        href={contact.twitter}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring flex h-full flex-col bg-black text-left text-[#e7e9ea]"
      >
        <div className="relative h-20 shrink-0 bg-[#333639]">
          <Image src={profile.heroBackdropSrc} alt="" fill sizes="320px" className="object-cover" />
        </div>
        <div className="flex items-end justify-between px-4">
          <Headshot size={64} className="relative -mt-8 h-16 w-16 border-4 border-black" />
          <span className="mt-2 rounded-full bg-[#eff3f4] px-4 py-1 text-caption-sm font-bold text-black">Follow</span>
        </div>
        <div className="px-4">
          <p className="mt-2 text-body-sm-strong text-white">{profile.displayName}</p>
          <p className="text-caption-sm text-[#71767b]">@{handle}</p>
          <p className="mt-2 line-clamp-3 text-caption-sm">{X_BIO}</p>
          <p className="mt-2 text-caption-sm text-[#71767b]">{profile.location}</p>
        </div>
        <div className="mt-auto flex border-t border-[#2f3336] px-4">
          <span className="border-b-4 border-[#1d9bf0] py-2 text-caption-sm font-bold text-white">Posts</span>
        </div>
      </a>
    </WidgetWindow>
  );
}

const FEATURED_WIN = {
  title: "3rd place — 10th China (Shenzhen) Innovation and Entrepreneurship International Competition (Australia Division)",
  meta: "Shortlisted competitor · Marine Economy track · Sydney · Sep 2026",
  summary:
    "One of 21 Australia Division finalists selected from nearly 500 applications. I pitched intelliGIS Marine — AI-powered maritime and port intelligence — and placed 3rd in the Marine Economy track at the Sydney finals.",
  images: [
    { src: "/images/wins/shenzhen-competition-experience.png", width: 774, height: 613, alt: "LinkedIn experience entry for the 3rd place finish at the 10th China (Shenzhen) competition" },
    { src: "/images/wins/shenzhen-competition-certification.png", width: 780, height: 344, alt: "LinkedIn certification for the 3rd place finish, issued Sep 2026" },
  ],
  logo: { src: "/images/wins/shenzhen-competition-logo.png", width: 166, height: 86, alt: "Innovation & Entrepreneurship International Competition, Shenzhen, China logo" },
  linkedin: "https://www.linkedin.com/in/rudra-keshwani/",
};

const [experienceShot, certificationShot] = FEATURED_WIN.images;

function WinScreenshot({ image }: { image: (typeof FEATURED_WIN.images)[number] }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes="(min-width: 768px) 50vw, 100vw"
      className="h-auto w-full self-start rounded-md border border-hairline"
    />
  );
}

function FeaturedWin() {
  return (
    <article className="mt-6 rounded-lg border border-hairline bg-surface-elevated p-5 lg:p-6">
      <p className="text-caption-sm font-semibold uppercase tracking-wider text-accent-blue">Featured win</p>
      <h3 className="mt-2 text-heading-sm text-on-dark">
        <span aria-hidden="true">🥉 </span>
        {FEATURED_WIN.title}
      </h3>
      <p className="mt-1 text-caption-md text-mute">{FEATURED_WIN.meta}</p>
      <p className="mt-3 max-w-3xl text-body-sm text-body">{FEATURED_WIN.summary}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <WinScreenshot image={experienceShot} />
        <div className="flex flex-col gap-4">
          <WinScreenshot image={certificationShot} />
          <div className="flex min-h-28 flex-1 items-center justify-center rounded-md border border-hairline bg-white p-4">
            <Image
              src={FEATURED_WIN.logo.src}
              alt={FEATURED_WIN.logo.alt}
              width={FEATURED_WIN.logo.width}
              height={FEATURED_WIN.logo.height}
              className="h-auto max-h-32 w-auto max-w-full object-contain"
            />
          </div>
        </div>
      </div>
      <a
        href={FEATURED_WIN.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="link-inline mt-4 inline-block text-caption-md"
      >
        See my LinkedIn page for more details →
      </a>
    </article>
  );
}

export function WidgetsSection({ githubProfile }: { githubProfile: GithubProfile | null }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CursorWidget />
        <LinkedInWidget />
        <GithubWidget githubProfile={githubProfile} />
        <XWidget />
      </div>
      <FeaturedWin />
    </>
  );
}
