import { isSectionVisible } from "@/app/section-visibility";

const allNavItems = [
  { label: "Profile", href: "/#profile" },
  { label: "About", href: "/#about" },
  { label: "TIBER", href: "/#tiber" },
  { label: "Profiles & wins", href: "/#profiles" },
  { label: "Experience", href: "/#experience" },
  { label: "Education", href: "/#education" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "GitHub", href: "/#github" },
  { label: "Resume", href: "/#resume" },
  { label: "Posts", href: "/#featured-posts" },
  { label: "Life", href: "/life-checklist" },
  { label: "Quiz", href: "/pop-quiz" },
  { label: "Guestbook", href: "/guestbook" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#connect" },
  { label: "Travel", href: "/#travel" },
  { label: "Infrastructure", href: "/#infrastructure" },
] as const;

export type SiteNavItem = (typeof allNavItems)[number];

export const siteNavItems: readonly SiteNavItem[] = allNavItems.filter(
  (item) => !item.href.startsWith("/#") || isSectionVisible(item.href.slice(2)),
);

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/blog") {
    return pathname === "/blog" || pathname.startsWith("/blog/");
  }
  if (href === "/life-checklist" || href === "/pop-quiz" || href === "/guestbook") {
    return pathname === href;
  }
  // Home section links: only highlight Profile while on the home page
  if (href === "/#profile") {
    return pathname === "/";
  }
  return false;
}
