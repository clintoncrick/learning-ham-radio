import type { Page } from "@playwright/test";

const links = new Set([
  "Learning Ham Radio home",
  "Account",
  "Guest",
  "Today",
  "Learn",
  "Glossary",
  "Lab",
  "Repeater",
  "Signals",
  "Net check-in",
  "Phone only",
  "Two radios",
  "With a radio",
  "Radio or paper",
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
