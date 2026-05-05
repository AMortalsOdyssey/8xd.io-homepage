import type { ReactNode } from "react";
import { WebGLStage } from "@/components/webgl-stage";

const socialLinks = [
  {
    icon: <AmoIcon />,
    href: "https://amo.8xd.io",
    label: "AMO",
  },
  {
    icon: <GitHubIcon />,
    href: "https://github.com/AMortalsOdyssey",
    label: "GitHub",
  },
  {
    icon: <XIcon />,
    href: "https://x.com/bobojiang2016",
    label: "X",
  },
  {
    icon: <MailIcon />,
    href: "mailto:founder@8xd.io",
    label: "Email",
  },
] satisfies Array<{
  icon: ReactNode;
  href: string;
  label: string;
}>;

export function HomepageScene() {
  return (
    <main className="homepage-shell">
      <WebGLStage />

      <div className="homepage-overlay">
        <header className="site-nav">
          <a className="site-nav__brand" href="#top">
            8XD
          </a>
          <nav className="site-nav__links" aria-label="Primary">
            <a href="https://amo.8xd.io">AMO</a>
            <a href="#studio">Studio</a>
            <a href="mailto:founder@8xd.io">Contact</a>
          </nav>
        </header>

        <section className="hero-section" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-copy__eyebrow">8XD / AI-native story worlds</p>
            <h1 className="center-wordmark" id="hero-title">
              8XD
            </h1>
            <p className="hero-copy__body">
              Building AI-native entertainment products where characters remember,
              stories branch, and fictional worlds stay coherent under user choice.
            </p>
            <div className="hero-actions" aria-label="Primary actions">
              <a className="hero-actions__primary" href="https://amo.8xd.io">
                Explore AMO
              </a>
              <a className="hero-actions__secondary" href="mailto:founder@8xd.io">
                founder@8xd.io
              </a>
            </div>
          </div>

          <aside className="product-signal" aria-label="AMO product summary">
            <p className="product-signal__label">First product</p>
            <h2>AMO</h2>
            <p>
              An AI-native roleplay and storyplay product built around
              chapter-aware memory, role consistency, and branching worldlines.
            </p>
            <dl className="product-metrics">
              <div>
                <dt>Stack</dt>
                <dd>GCP / GKE / Vertex AI</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>Live at amo.8xd.io</dd>
              </div>
            </dl>
          </aside>
        </section>

        <section className="studio-section" id="studio" aria-labelledby="studio-title">
          <p className="studio-section__eyebrow">Studio thesis</p>
          <h2 id="studio-title">
            Products for persistent characters, living lore, and playable fiction.
          </h2>
          <div className="studio-grid">
            <article>
              <span>01</span>
              <h3>Character memory</h3>
              <p>
                Keep behavior grounded in source material, relationship state, and
                the user&apos;s current worldline.
              </p>
            </article>
            <article>
              <span>02</span>
              <h3>Storyplay systems</h3>
              <p>
                Turn linear fiction into interactive branches without losing the
                internal logic of the world.
              </p>
            </article>
            <article>
              <span>03</span>
              <h3>Cloud-native AI</h3>
              <p>
                Run production story infrastructure on Google Cloud with a clear
                path toward durable, scalable user experiences.
              </p>
            </article>
          </div>
        </section>

        <nav className="social-dock" id="social" aria-label="Social links">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              className="social-dock__link"
              href={link.href}
              aria-label={link.label}
              title={link.label}
              target={link.href.startsWith("mailto:") ? undefined : "_blank"}
              rel={link.href.startsWith("mailto:") ? undefined : "noreferrer"}
            >
              {link.icon}
            </a>
          ))}
        </nav>

        <footer className="site-footer">
          <span>8XD / AI-native entertainment / AMO</span>
          <a href="mailto:founder@8xd.io">founder@8xd.io</a>
        </footer>
      </div>
    </main>
  );
}

function AmoIcon() {
  return <span className="social-dock__amo">AMO</span>;
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.7 1.24 3.35.95.1-.74.4-1.24.73-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18.92-.26 1.9-.38 2.88-.39.98 0 1.96.13 2.88.39 2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.08 0 4.43-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.9 2h3.35l-7.32 8.36L23.55 22h-6.75l-5.29-6.92L5.45 22H2.1l7.83-8.95L1.66 2h6.92l4.78 6.32L18.9 2Zm-1.18 17.95h1.86L7.56 3.94H5.57l12.15 16.01Z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M4.75 6.75h14.5v10.5H4.75z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="m5.25 7.25 6.75 5.4 6.75-5.4"
      />
    </svg>
  );
}
