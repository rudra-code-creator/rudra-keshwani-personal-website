import type { ReactNode } from "react";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { CollapseToggle, CollapsibleContent, CollapsibleSection } from "@/components/CollapsibleSection";
import { EducationGraphic } from "@/components/EducationGraphic";
import { EducationStockImage } from "@/components/EducationStockImage";
import { DocumentHub } from "@/components/DocumentHub";
import { FeaturedLinkedInPostsCarousel } from "@/components/FeaturedLinkedInPostsCarousel";
import { FeaturedProjectsBento } from "@/components/FeaturedProjectsBento";
import { ExpandableList } from "@/components/ExpandableList";
import { GithubContributionHeatmap } from "@/components/GithubContributionHeatmap";
import { HeroBanner } from "@/components/HeroBanner";
import { HoverImagePreview } from "@/components/HoverImagePreview";
import { InfrastructureMap } from "@/components/InfrastructureMap";
import {
  BriefcaseIcon,
  ChecklistIcon,
  CompassIcon,
  CraneIcon,
  DocumentIcon,
  GlobeIcon,
  GraduationIcon,
  LinkedInIcon,
  MailIcon,
  PenIcon,
  ProjectsIcon,
  GithubIcon,
  QuizIcon,
  RocketIcon,
  SparklesIcon,
  UserIcon,
  UsersIcon,
  WidgetsIcon,
} from "@/components/SectionIcons";
import { VisitedCountriesMap } from "@/components/VisitedCountriesMap";
import { WidgetsSection } from "@/components/WidgetsSection";
import {
  aboutParagraphs,
  certificationGallery,
  contact,
  education,
  experience,
  profile,
  tiberPillars,
  topSkills,
  volunteerNote,
} from "./content";
import {
  lifeChecklistDoneCount,
  lifeChecklistRemainingCount,
  lifeChecklistTotalCount,
} from "./life-checklist-data";
import { getFeaturedLinkedInPosts } from "./featured-linkedin-posts-data";
import { sectionVisibility, type SectionId } from "./section-visibility";
import { popQuizQuestionCount } from "./pop-quiz-data";
import { visitedCityCount, visitedCountryCount } from "./travel-data";
import { formatPostDate, getAllPosts } from "@/lib/blog";
import { getDocuments } from "@/lib/documents";
import { getGithubContributionCalendar } from "@/lib/github-contributions";
import { getGithubProfile } from "@/lib/github-profile";

const sectionCardClass = "min-w-0 rounded-lg border border-hairline bg-surface p-6 lg:p-8";

function SectionHeader({
  id,
  icon,
  action,
  children,
}: {
  id: string;
  icon: ReactNode;
  action?: ReactNode;
  children: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h2 id={id} className="flex min-w-0 items-center gap-2.5 text-heading-lg text-ink">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-card text-accent-blue">
          {icon}
        </span>
        <span className="min-w-0">{children}</span>
      </h2>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {action}
        <CollapseToggle label={children} />
      </div>
    </div>
  );
}

function ShowIf({ section, children }: { section: SectionId; children: ReactNode }) {
  return sectionVisibility[section] ? children : null;
}

function SectionCard({
  id,
  title,
  icon,
  action,
  children,
}: {
  id: SectionId;
  title: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  const headingId = `${id}-heading`;
  return (
    <ShowIf section={id}>
      <CollapsibleSection id={id} labelledBy={headingId} className="section-y">
        <div className="mx-auto max-w-content px-gutter">
          <div className={sectionCardClass}>
            <SectionHeader id={headingId} icon={icon} action={action}>
              {title}
            </SectionHeader>
            <CollapsibleContent className="mt-6">{children}</CollapsibleContent>
          </div>
        </div>
      </CollapsibleSection>
    </ShowIf>
  );
}

function SubHeading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-heading-sm text-on-dark">
      <span className="text-accent-blue">{icon}</span>
      <span>{children}</span>
    </h3>
  );
}

const hoverTitleClass =
  "inline-block transition-[transform,color] duration-500 group-data-[hover-active]:translate-x-1.5 group-data-[hover-active]:text-primary";

const hoverLogoClass =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-surface-card text-caption-sm text-mute ring-1 ring-transparent transition-[box-shadow,transform] duration-300 group-data-[hover-active]:scale-105 group-data-[hover-active]:ring-primary";

const iconSize = { width: 18, height: 18 };

function JobCard({ job, hoverIndex }: { job: (typeof experience)[number]; hoverIndex: number }) {
  return (
    <article
      data-hover-index={hoverIndex}
      className="group flex gap-4 rounded-md border border-hairline bg-surface p-4 transition-colors duration-300 data-[hover-active]:border-primary"
    >
      <div className={hoverLogoClass} aria-hidden>
        {job.logoSrc ? (
          <Image
            src={job.logoSrc}
            alt={`${job.org} logo`}
            width={36}
            height={36}
            className="h-9 w-9 rounded-sm object-contain"
          />
        ) : (
          "◆"
        )}
      </div>
      <div className="min-w-0">
        <h3 className={hoverTitleClass + " text-heading-sm text-on-dark"}>{job.title}</h3>
        <p className="text-body-sm-strong text-body">{job.org}</p>
        <p className="mt-1 text-caption-md text-mute">
          {job.type} · {job.date} · {job.place}
        </p>
        <p className="mt-3 text-body-sm text-body">{job.summary}</p>
        {job.skills ? <p className="mt-2 text-caption-sm text-stone">{job.skills}</p> : null}
      </div>
    </article>
  );
}

function ContactButtons() {
  const links = [
    { label: "LinkedIn", href: contact.linkedin },
    { label: "GitHub", href: contact.github },
    { label: "X", href: contact.twitter },
    { label: "Instagram", href: contact.instagram },
    { label: "Egoist Machines", href: contact.egoist },
    { label: "Cursor", href: contact.cursor },
  ];
  return (
    <div className="flex flex-wrap gap-3">
      <a href={`mailto:${contact.email}`} className="focus-ring btn-primary">
        Email
      </a>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring install-btn"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

export default async function Home() {
  const latestPosts = getAllPosts().slice(0, 3);
  const featuredPosts = getFeaturedLinkedInPosts();
  const documents = getDocuments();
  const [githubCalendar, githubProfile] = await Promise.all([
    getGithubContributionCalendar(),
    getGithubProfile(),
  ]);
  const founderExperience = experience.filter((job) => job.org === "intelliGIS" || job.org === "unpaste.ai");
  const otherExperience = experience.filter((job) => job.org !== "intelliGIS" && job.org !== "unpaste.ai");

  return (
    <>
      <main>
        {/* Hero cover + profile / about split */}
        <section id="profile" className="relative">
          <HeroBanner />

          <div className="relative z-10 mx-auto grid max-w-content gap-12 px-gutter pb-4 pt-8 lg:grid-cols-2 lg:gap-16 lg:pb-section lg:pt-10">
            <ShowIf section="about">
              <CollapsibleSection as="div" id="about" labelledBy="about-heading" className={sectionCardClass}>
                <SectionHeader id="about-heading" icon={<UserIcon {...iconSize} />}>
                  About
                </SectionHeader>
                <CollapsibleContent className="mt-6">
                  <HoverImagePreview images={aboutParagraphs.map((paragraph) => paragraph.image)}>
                    <ExpandableList
                      className="space-y-2 text-body-md text-body"
                      items={aboutParagraphs.map((paragraph, i) => (
                        <p
                          key={paragraph.text.slice(0, 24)}
                          data-hover-index={i}
                          className="-mx-3 cursor-default rounded-md border-l-2 border-transparent px-3 py-2 transition-[color,background-color,border-color,transform] duration-300 data-[hover-active]:translate-x-1 data-[hover-active]:border-primary data-[hover-active]:bg-surface-elevated data-[hover-active]:text-on-dark"
                        >
                          {paragraph.text}
                        </p>
                      ))}
                    />
                  </HoverImagePreview>
                </CollapsibleContent>
              </CollapsibleSection>
            </ShowIf>

            <ShowIf section="tiber">
              <CollapsibleSection as="div" id="tiber" labelledBy="tiber-heading" className={sectionCardClass}>
                <SectionHeader id="tiber-heading" icon={<CompassIcon {...iconSize} />}>
                  TIBER framework
                </SectionHeader>
                <CollapsibleContent className="mt-6">
                  <HoverImagePreview images={tiberPillars.map((pillar) => pillar.image)}>
                    <ExpandableList
                      as="ul"
                      className="space-y-4"
                      items={tiberPillars.map((item, i) => (
                        <div
                          key={item.key}
                          data-hover-index={i}
                          className="group cursor-default rounded-md border border-hairline bg-surface px-4 py-4 text-body-md text-body transition-colors duration-300 data-[hover-active]:border-primary"
                        >
                          <span className={hoverTitleClass + " font-medium text-on-dark"}>{item.label}</span>
                          <span className="text-on-dark-mute"> — </span>
                          <span className="transition-opacity duration-500 group-data-[hover-active]:opacity-70">
                            {item.desc}
                          </span>
                        </div>
                      ))}
                    />
                  </HoverImagePreview>
                </CollapsibleContent>
              </CollapsibleSection>
            </ShowIf>
          </div>

          <div className="mx-auto max-w-content px-gutter pb-4 lg:pb-section">
            <div className="rounded-lg border border-hairline bg-surface p-6">
              <p className="text-body-md text-body">{profile.headline}</p>
            </div>

            <div className="mt-8">
              <ContactButtons />
            </div>

            <div className="mt-10 rounded-lg border border-hairline bg-surface p-5">
              <p className="text-body-sm-strong text-on-dark">Work arrangement</p>
              <p className="mt-1 text-body-sm text-on-dark-mute">{profile.openToWork}</p>
            </div>

            <p className="mt-8 text-caption-md text-mute">{volunteerNote}</p>
          </div>
        </section>

        <SectionCard id="profiles" title="Featured profiles and wins" icon={<WidgetsIcon {...iconSize} />}>
          <WidgetsSection githubProfile={githubProfile} />
        </SectionCard>

        <SectionCard id="experience" title="Experience" icon={<BriefcaseIcon {...iconSize} />}>
          <HoverImagePreview images={[...founderExperience, ...otherExperience].map((job) => job.image)}>
            <SubHeading icon={<RocketIcon width={16} height={16} />}>Founder roles</SubHeading>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {founderExperience.map((job, i) => (
                <JobCard key={`${job.org}-${job.title}`} job={job} hoverIndex={i} />
              ))}
            </div>

            <div className="mt-10">
              <SubHeading icon={<UsersIcon width={16} height={16} />}>Other roles</SubHeading>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {otherExperience.map((job, i) => (
                <JobCard
                  key={`${job.org}-${job.title}`}
                  job={job}
                  hoverIndex={founderExperience.length + i}
                />
              ))}
            </div>
          </HoverImagePreview>
        </SectionCard>

        <SectionCard id="education" title="Education & certifications" icon={<GraduationIcon {...iconSize} />}>
          <div className="grid gap-8 lg:grid-cols-[20%_minmax(0,1fr)_30%] lg:items-stretch lg:gap-[5px]">
            <div className="relative z-0 hidden h-full overflow-hidden rounded-md lg:block">
              <EducationGraphic />
            </div>
            <HoverImagePreview images={education.map((ed) => ed.image)} className="min-w-0">
              <ul className="space-y-6 lg:px-6">
                {education.map((ed, i) => (
                  <li
                    key={ed.school + ed.date}
                    data-hover-index={i}
                    className="group cursor-default border-t border-hairline pt-6 first:border-t-0 first:pt-0"
                  >
                    <div className="flex gap-4">
                      <div className={hoverLogoClass} aria-hidden>
                        {ed.logoSrc ? (
                          <Image
                            src={ed.logoSrc}
                            alt={`${ed.school} logo`}
                            width={36}
                            height={36}
                            className="h-9 w-9 rounded-sm object-contain"
                          />
                        ) : (
                          "◆"
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={hoverTitleClass + " text-heading-sm text-on-dark"}>{ed.school}</p>
                        <p className="mt-2 text-body-md text-body">{ed.detail}</p>
                        <p className="mt-1 text-caption-md text-mute">{ed.date}</p>
                        {ed.extra ? <p className="mt-2 text-caption-sm text-stone">{ed.extra}</p> : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </HoverImagePreview>
            <div className="relative z-0 hidden h-full min-w-0 overflow-hidden rounded-md lg:block">
              <EducationStockImage />
            </div>
          </div>

          <div className="mt-8 border-t border-hairline pt-6">
            <SubHeading icon={<DocumentIcon width={16} height={16} />}>Licenses &amp; certifications gallery</SubHeading>
            <p className="mt-1 text-caption-md text-mute">From my LinkedIn — click any to view full size.</p>
            <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {certificationGallery.map((image) => (
                <a
                  key={image.src}
                  href={image.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring group block overflow-hidden rounded-md border border-hairline transition-colors hover:border-primary"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </a>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard id="skills" title="Top skills" icon={<SparklesIcon {...iconSize} />}>
          <p className="max-w-3xl text-body-lg text-body">{topSkills}</p>
          <p className="mt-6 text-body-md text-mute">
            Full skills list (44+) on{" "}
            <a href={contact.linkedin} className="link-inline font-medium" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            .
          </p>
        </SectionCard>

        <SectionCard id="projects" title="Projects I've built" icon={<ProjectsIcon {...iconSize} />}>
          <p className="max-w-2xl text-body-md text-body">
            Selected builds — explore the grid, open a live site, or dig into the code.
          </p>
          <FeaturedProjectsBento />
        </SectionCard>

        <SectionCard id="github" title="GitHub contributions" icon={<GithubIcon {...iconSize} />}>
          <p className="max-w-2xl text-body-md text-body">
            The green tiles — last year of commits, PRs, and reviews on{" "}
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary"
            >
              @rudra-code-creator
            </a>
            .
          </p>
          {githubCalendar ? (
            <GithubContributionHeatmap calendar={githubCalendar} />
          ) : (
            <p className="mt-6 text-body-sm text-mute">
              Couldn&apos;t load the contribution graph right now.{" "}
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary"
              >
                Open GitHub
              </a>{" "}
              instead.
            </p>
          )}
        </SectionCard>

        <SectionCard id="resume" title="Document hub" icon={<DocumentIcon {...iconSize} />}>
          <p className="max-w-2xl text-body-md text-body">
            Different contexts call for different introductions. Preview a document inline, download it, or expand it for a closer look.
          </p>
          <Suspense fallback={<p className="mt-6 text-body-sm text-mute">Loading documents…</p>}>
            <DocumentHub documents={documents} />
          </Suspense>
        </SectionCard>

        <SectionCard
          id="featured-posts"
          title="Featured LinkedIn posts"
          icon={<LinkedInIcon {...iconSize} />}
          action={
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="focus-ring btn-tertiary">
              View profile
            </a>
          }
        >
          <p className="max-w-2xl text-body-md text-body">
            A few posts I&apos;m proud of — building, TIBER, and the founder path.
          </p>
          {featuredPosts.length > 0 ? (
            <FeaturedLinkedInPostsCarousel posts={featuredPosts} />
          ) : (
            <p className="mt-8 rounded-md border border-dashed border-hairline bg-surface px-4 py-8 text-center text-body-sm text-mute">
              Featured posts will appear here once embed links are added.
            </p>
          )}
        </SectionCard>

        <SectionCard
          id="life-checklist"
          title="Life Checklist"
          icon={<ChecklistIcon {...iconSize} />}
          action={
            <Link href="/life-checklist" className="focus-ring btn-primary">
              See full checklist
            </Link>
          }
        >
          <p className="max-w-2xl text-body-md text-body">
            What I&apos;ve checked off so far — school, building, and the early founder path. On
            the full page you can browse my list and complete your own on{" "}
            <a href="https://neal.fun/life-checklist/" className="link-inline" target="_blank" rel="noopener noreferrer">
              Neal.fun
            </a>
            .
          </p>
          <p className="mt-6 text-caption-md text-mute">
            {lifeChecklistDoneCount} of {lifeChecklistTotalCount} checked · {lifeChecklistRemainingCount}{" "}
            still to go · full list + Neal.fun embed on the dedicated page.
          </p>
        </SectionCard>

        <SectionCard
          id="pop-quiz"
          title="Pop Quiz"
          icon={<QuizIcon {...iconSize} />}
          action={
            <Link href="/pop-quiz" className="focus-ring btn-primary">
              Take the quiz →
            </Link>
          }
        >
          <p className="max-w-2xl text-body-md text-body">
            Think you know the TIBER guy? {popQuizQuestionCount} questions, streak bonuses, light
            roasts for wrong answers, and a tier ranking at the end — from &ldquo;Who even are
            you?&rdquo; to &ldquo;Honorary cofounder.&rdquo;
          </p>
          <p className="mt-6 text-caption-md text-mute">No timer. No account. Just vibes.</p>
        </SectionCard>

        <SectionCard
          id="blog"
          title="Blog"
          icon={<PenIcon {...iconSize} />}
          action={
            <Link href="/blog" className="focus-ring btn-primary">
              All posts →
            </Link>
          }
        >
          <p className="max-w-2xl text-body-md text-body">
            Blog posts about my journey and learnings. These are some of my recent posts:
          </p>
          {latestPosts.length > 0 ? (
            <ul className="mt-8 space-y-3">
              {latestPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="focus-ring group flex flex-wrap items-baseline justify-between gap-2 rounded-md border border-hairline bg-surface-elevated px-4 py-3 transition hover:border-hairline-strong"
                  >
                    <span className="text-body-md text-on-dark group-hover:text-ink">{post.title}</span>
                    <time dateTime={post.date} className="text-caption-md text-mute">
                      {formatPostDate(post.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-caption-md text-mute">No posts yet — check back soon.</p>
          )}
        </SectionCard>

        <SectionCard id="connect" title="Contact" icon={<MailIcon {...iconSize} />}>
          <p className="text-body-lg text-body">{contact.closing}</p>
          <div className="mt-8">
            <ContactButtons />
          </div>
          <p className="mt-8 text-caption-md text-mute">{contact.email}</p>
        </SectionCard>

        <SectionCard id="travel" title="Places I've been" icon={<GlobeIcon {...iconSize} />}>
          <p className="max-w-2xl text-body-md text-body">
            {visitedCountryCount} countries and {visitedCityCount} cities so far — dark blue where
            I&apos;ve lived, blue where I&apos;ve explored, light blue for airport layovers, white
            dots for cities.
          </p>
          <div className="mt-8">
            <VisitedCountriesMap />
          </div>
        </SectionCard>

        <SectionCard id="infrastructure" title="Infrastructure I'm excited about" icon={<CraneIcon {...iconSize} />}>
          <p className="max-w-2xl text-body-md text-body">
            Megaprojects reshaping how Asia moves people, goods and power — canals, railways, ports,
            airports, dams and whole new cities I keep reading about.
          </p>
          <div className="mt-8">
            <InfrastructureMap />
          </div>
        </SectionCard>
      </main>

      <footer className="relative border-t border-hairline bg-surface">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hero-stripe-start/50 to-transparent"
          aria-hidden
        />
        <div className="mx-auto max-w-content px-gutter py-4">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-body-sm-strong text-on-dark">Links</p>
              <ul className="mt-4 space-y-3 text-body-sm text-body">
                <li>
                  <a href={contact.linkedin} className="link-footer" target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={contact.github} className="link-footer" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={contact.twitter} className="link-footer" target="_blank" rel="noopener noreferrer">
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a href={contact.instagram} className="link-footer" target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={contact.egoist} className="link-footer" target="_blank" rel="noopener noreferrer">
                    Egoist Machines
                  </a>
                </li>
                <li>
                  <a href={contact.cursor} className="link-footer" target="_blank" rel="noopener noreferrer">
                    Cursor
                  </a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`} className="link-footer">
                    Email
                  </a>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-3">
              <p className="text-body-sm-strong text-on-dark">Colophon</p>
              <p className="mt-4 text-body-sm text-mute">
                personal site of Rudra Keshwani with Omarchy-matched themes (Nord default): JetBrains Mono,
                frost brand CTAs, stippled field, sidebar navigation, command palette, and a theme picker with
                preview thumbnails.
              </p>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t border-hairline pt-10 text-caption-sm text-mute sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Rudra Keshwani</p>
            <p>
              Built with Next.js ·{" "}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="link-footer">
                Vercel
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
