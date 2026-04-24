import { WebGLStage } from "@/components/webgl-stage";

const socialLinks = [
  {
    href: "https://github.com/AMortalsOdyssey",
    label: "GitHub",
    value: "AMortalsOdyssey",
  },
  {
    href: "https://x.com",
    label: "X",
    value: "signals / experiments",
  },
  {
    href: "mailto:founder@8xd.io",
    label: "Email",
    value: "founder@8xd.io",
  },
];

export function HomepageScene() {
  return (
    <main className="homepage-shell">
      <WebGLStage />

      <div className="homepage-overlay">
        <header className="site-nav">
          <a className="site-nav__brand" href="#top">
            XD
          </a>
          <nav className="site-nav__links" aria-label="Primary">
            <a href="https://amo.8xd.io">AMO</a>
            <a href="#social">Social</a>
            <a href="mailto:founder@8xd.io">Contact</a>
          </nav>
        </header>

        <section className="hero-copy" id="top">
          <p className="hero-copy__eyebrow">8XD / sci-fi personal base</p>
          <h1>
            A more cinematic 8XD surface, rebuilt around real-time motion
            instead of static layout tricks.
          </h1>
          <p className="hero-copy__body">
            The center belongs to the system mark. Personal signal, social
            presence, and AMO stay docked at the edge.
          </p>
        </section>

        <aside className="hud-panel hud-panel--left">
          <p className="hud-panel__label">stack class</p>
          <p className="hud-panel__value">three.js / shader-driven / cursor-reactive</p>
          <p className="hud-panel__label">motion note</p>
          <p className="hud-panel__value">flowing chroma from X to D with a centered 8XD core</p>
        </aside>

        <aside className="hud-panel hud-panel--right" id="social">
          <p className="hud-panel__label">flagship world</p>
          <h2 className="hud-panel__title">AMO</h2>
          <p className="hud-panel__value">
            AI-native story worlds with character chat, storyplay, graph
            exploration, and worldline memory.
          </p>

          <div className="hud-links">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                className="hud-link"
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={link.href.startsWith("mailto:") ? undefined : "noreferrer"}
              >
                <span>{link.label}</span>
                <span>{link.value}</span>
              </a>
            ))}
          </div>
        </aside>

        <footer className="site-footer">
          <span>8XD / personal system / AMO</span>
          <a href="mailto:founder@8xd.io">founder@8xd.io</a>
        </footer>
      </div>
    </main>
  );
}
