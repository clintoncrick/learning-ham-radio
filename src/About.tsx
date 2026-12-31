import sources from "../ATTRIBUTION.md?raw";
import materials from "../CONTENT-LICENSE.md?raw";
import license from "../LICENSE?raw";
import notices from "../THIRD-PARTY-NOTICES.txt?raw";

// These two project documents use headings, paragraphs and inline links.
// Only external HTTPS links leave the app. Local references are on this page.
function credits(document: string) {
  return document
    .trim()
    .split(/\r?\n\r?\n/)
    .slice(1)
    .map((block, index) => {
      if (block.startsWith("## ")) return <h3 key={index}>{block.slice(3)}</h3>;
      const parts = [];
      let start = 0;
      for (const match of block.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
        const [link, label, url] = match;
        parts.push(block.slice(start, match.index));
        parts.push(
          url.startsWith("https://") ? (
            <a key={match.index} href={url}>
              {label}
            </a>
          ) : (
            label
          ),
        );
        start = match.index + link.length;
      }
      return (
        <p key={index}>
          {parts}
          {block.slice(start)}
        </p>
      );
    });
}

export function About() {
  return (
    <section id="progress-about" tabIndex={-1} className="report-group">
      <h2>About &amp; licenses</h2>
      <p>
        Learning Ham Radio is an independent study guide for the US Technician
        license.
      </p>
      <details>
        <summary>Teaching materials and sources</summary>
        {credits(materials)}
        {credits(sources)}
      </details>
      <details>
        <summary>Code license</summary>
        <pre>{license}</pre>
      </details>
      <details>
        <summary>Third-party notices</summary>
        <pre>{notices}</pre>
      </details>
    </section>
  );
}
