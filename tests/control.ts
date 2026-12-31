import type { Page } from "@playwright/test";

const links = new Set([
  "Learning Ham Radio home",
  "Account",
  "Guest",
  "Today",
  "Learn",
  "Glossary",
  "Lab",
  "Local",
  "Exam",
  "Progress",
]);
export function control(page: Page, name: string) {
  return page.getByRole(links.has(name) ? "link" : "button", {
    name,
    exact: true,
  });
}
