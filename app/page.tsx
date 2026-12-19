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
import { popQuizQuestionCount } from "./pop-quiz-data";
import { visitedCityCount, visitedCountryCount } from "./travel-data";
import { formatPostDate, getAllPosts } from "@/lib/blog";
import { getDocuments } from "@/lib/documents";
import { getGithubContributionCalendar } from "@/lib/github-contributions";
import { getGithubProfile } from "@/lib/github-profile";

function SectionTitle({
  id,
  icon,
  children,
}: {
  id?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2 id={id} className="flex items-center gap-2.5 text-heading-lg text-ink">
      {icon ? (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-card text-accent-blue">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
      <CollapseToggle label={typeof children === "string" ? children : "section"} />
    </h2>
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
            <CollapsibleSection
              as="div"
              id="about"
              labelledBy="about-heading"
              className="min-w-0 rounded-lg border border-hairline bg-surface p-6 lg:p-8"
            >
              <SectionTitle id="about-heading" icon={<UserIcon width={18} height={18} />}>
                About
              </SectionTitle>
              <CollapsibleContent>
              <HoverImagePreview images={aboutParagraphs.map((paragraph) => paragraph.image)}>
                <ExpandableList
                  className="mt-6 space-y-2 text-body-md text-body"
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

            <CollapsibleSection
              as="div"
              id="tiber"
              labelledBy="tiber-heading"
              className="min-w-0 rounded-lg border border-hairline bg-surface-elevated p-6 lg:p-8"
            >
              <SectionTitle id="tiber-heading" icon={<CompassIcon width={18} height={18} />}>
                TIBER framework
              </SectionTitle>
              <CollapsibleContent>
              <HoverImagePreview images={tiberPillars.map((pillar) => pillar.image)}>
                <ExpandableList
                  as="ul"
                  className="mt-8 space-y-4"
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
          </div>

          <div className="mx-auto max-w-content px-gutter pb-4 lg:pb-section">
            <div className="rounded-lg border border-hairline bg-surface p-6">
              <p className="text-body-md text-body">{profile.headline}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${contact.email}`} className="focus-ring btn-primary">
                Email
              </a>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                LinkedIn
              </a>
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                GitHub
              </a>
              <a
                href={contact.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                X
              </a>
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Instagram
              </a>
              <a
                href={contact.egoist}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Egoist Machines
              </a>
              <a
                href={contact.cursor}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Cursor
              </a>
            </div>

            <div className="mt-10 rounded-lg border border-hairline bg-surface-elevated p-5">
              <p className="text-body-sm-strong text-on-dark">Work arrangement</p>
              <p className="mt-1 text-body-sm text-on-dark-mute">{profile.openToWork}</p>
            </div>

            <p className="mt-8 text-caption-md text-mute">{volunteerNote}</p>
          </div>
        </section>

        <CollapsibleSection id="widgets" labelledBy="widgets-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter">
            <SectionTitle id="widgets-heading" icon={<WidgetsIcon width={18} height={18} />}>
              Widgets
            </SectionTitle>
            <CollapsibleContent className="mt-8">
              <WidgetsSection githubProfile={githubProfile} />
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="experience" labelledBy="exp-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter">
            <SectionTitle id="exp-heading" icon={<BriefcaseIcon width={18} height={18} />}>
              Experience
            </SectionTitle>
            <CollapsibleContent>
            <HoverImagePreview images={[...founderExperience, ...otherExperience].map((job) => job.image)}>
              <div className="mt-8">
                <SubHeading icon={<RocketIcon width={16} height={16} />}>Founder roles</SubHeading>
              </div>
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
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="education" labelledBy="edu-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter">
            <div className="grid gap-8 lg:grid-cols-[20%_minmax(0,1fr)_30%] lg:items-stretch lg:gap-[5px]">
              <CollapsibleContent className="relative z-0 hidden h-full overflow-hidden lg:block">
                <EducationGraphic />
              </CollapsibleContent>
              <div className="relative z-10 min-w-0 rounded-lg border border-hairline bg-surface p-6 lg:col-start-2 lg:p-8">
                <SectionTitle id="edu-heading" icon={<GraduationIcon width={18} height={18} />}>
                  Education & certifications
                </SectionTitle>
                <CollapsibleContent>
                <HoverImagePreview images={education.map((ed) => ed.image)}>
                  <ul className="mt-8 space-y-6">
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
                </CollapsibleContent>
              </div>
              <CollapsibleContent className="relative z-0 hidden h-full min-w-0 overflow-hidden lg:block">
                <EducationStockImage />
              </CollapsibleContent>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="skills" labelledBy="skills-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter">
            <SectionTitle id="skills-heading" icon={<SparklesIcon width={18} height={18} />}>
              Top skills
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-8 max-w-3xl text-body-lg text-body">{topSkills}</p>
            <p className="mt-6 text-body-md text-mute">
              Full skills list (44+) on{" "}
              <a
                href={contact.linkedin}
                className="link-inline font-medium"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              .
            </p>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="projects" labelledBy="projects-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface-elevated p-6 lg:p-8">
            <SectionTitle id="projects-heading" icon={<ProjectsIcon width={18} height={18} />}>
              Projects I&apos;ve built
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
              Selected builds — explore the grid, open a live site, or dig into the code.
            </p>
            <FeaturedProjectsBento />
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="github" labelledBy="github-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface p-6 lg:p-8">
            <SectionTitle id="github-heading" icon={<GithubIcon width={18} height={18} />}>
              GitHub contributions
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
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
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="resume" labelledBy="resume-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface p-6 lg:p-8">
            <SectionTitle id="resume-heading" icon={<DocumentIcon width={18} height={18} />}>
              Document hub
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-3 text-body-sm text-mute">
              Different contexts call for different introductions. Preview a document inline, download it, or expand it for a closer look.
            </p>
            <Suspense fallback={<p className="mt-6 text-body-sm text-mute">Loading documents…</p>}>
              <DocumentHub documents={documents} />
            </Suspense>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          id="featured-posts"
          labelledBy="featured-posts-heading"
          className="section-y"
        >
          <div className="w-full px-gutter">
            <div className="rounded-lg border border-hairline bg-surface-elevated py-6 lg:py-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SectionTitle id="featured-posts-heading" icon={<LinkedInIcon width={18} height={18} />}>
                  Featured LinkedIn posts
                </SectionTitle>
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring btn-tertiary"
                >
                  View profile
                </a>
              </div>
              <CollapsibleContent>
              <p className="mt-4 max-w-2xl text-body-md text-body">
                A few posts I&apos;m proud of — building, TIBER, and the founder path.
              </p>

              {featuredPosts.length > 0 ? (
                <FeaturedLinkedInPostsCarousel posts={featuredPosts} />
              ) : (
                <p className="mt-8 rounded-md border border-dashed border-hairline bg-surface px-4 py-8 text-center text-body-sm text-mute">
                  Featured posts will appear here once embed links are added.
                </p>
              )}
              </CollapsibleContent>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          id="life-checklist"
          labelledBy="life-heading"
          className="section-y"
        >
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle id="life-heading" icon={<ChecklistIcon width={18} height={18} />}>
                Life Checklist
              </SectionTitle>
              <Link href="/life-checklist" className="focus-ring btn-primary">
                See full checklist
              </Link>
            </div>
            <CollapsibleContent>
            <p className="mt-4 text-body-md text-body">
              What I&apos;ve checked off so far — school, building, and the early founder path. On
              the full page you can browse my list and complete your own on{" "}
              <a
                href="https://neal.fun/life-checklist/"
                className="link-inline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Neal.fun
              </a>
              .
            </p>
            <p className="mt-6 text-caption-md text-mute">
              {lifeChecklistDoneCount} of {lifeChecklistTotalCount} checked · {lifeChecklistRemainingCount}{" "}
              still to go · full list + Neal.fun embed on the dedicated page.
            </p>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          id="pop-quiz"
          labelledBy="quiz-heading"
          className="section-y"
        >
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface-elevated p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle id="quiz-heading" icon={<QuizIcon width={18} height={18} />}>
                Pop Quiz
              </SectionTitle>
              <Link href="/pop-quiz" className="focus-ring btn-primary">
                Take the quiz →
              </Link>
            </div>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
              Think you know the TIBER guy? {popQuizQuestionCount} questions, streak bonuses, light
              roasts for wrong answers, and a tier ranking at the end — from &ldquo;Who even are
              you?&rdquo; to &ldquo;Honorary cofounder.&rdquo;
            </p>
            <p className="mt-6 text-caption-md text-mute">
              No timer. No account. Just vibes.
            </p>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          id="blog"
          labelledBy="blog-heading"
          className="section-y"
        >
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle id="blog-heading" icon={<PenIcon width={18} height={18} />}>
                Blog
              </SectionTitle>
              <Link href="/blog" className="focus-ring btn-primary">
                All posts →
              </Link>
            </div>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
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
                      <span className="text-body-md text-on-dark group-hover:text-ink">
                        {post.title}
                      </span>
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
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="connect" labelledBy="connect-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline-strong bg-surface-elevated p-8 lg:p-10">
            <SectionTitle id="connect-heading" icon={<MailIcon width={18} height={18} />}>
              Contact
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-6 text-body-lg text-body">{contact.closing}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={`mailto:${contact.email}`} className="focus-ring btn-primary">
                Email
              </a>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                LinkedIn
              </a>
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                GitHub
              </a>
              <a
                href={contact.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                X
              </a>
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Instagram
              </a>
              <a
                href={contact.egoist}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Egoist Machines
              </a>
              <a
                href={contact.cursor}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring install-btn"
              >
                Cursor
              </a>
            </div>
            <p className="mt-8 text-caption-md text-mute">{contact.email}</p>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="travel" labelledBy="travel-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface p-6 lg:p-8">
            <SectionTitle id="travel-heading" icon={<GlobeIcon width={18} height={18} />}>
              Places I&apos;ve been
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
              {visitedCountryCount} countries and {visitedCityCount} cities so far — dark blue where
              I&apos;ve lived, blue where I&apos;ve explored, light blue for airport layovers, white
              dots for cities.
            </p>
            <div className="mt-8">
              <VisitedCountriesMap />
            </div>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>

        <CollapsibleSection id="infrastructure" labelledBy="infrastructure-heading" className="section-y">
          <div className="mx-auto max-w-content px-gutter rounded-lg border border-hairline bg-surface-elevated p-6 lg:p-8">
            <SectionTitle id="infrastructure-heading" icon={<CraneIcon width={18} height={18} />}>
              Infrastructure I&apos;m excited about
            </SectionTitle>
            <CollapsibleContent>
            <p className="mt-4 max-w-2xl text-body-md text-body">
              Megaprojects reshaping how Asia moves people, goods and power — canals, railways, ports,
              airports, dams and whole new cities I keep reading about.
            </p>
            <div className="mt-8">
              <InfrastructureMap />
            </div>
            </CollapsibleContent>
          </div>
        </CollapsibleSection>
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
