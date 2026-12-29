import './App.css';
import { useState, useEffect } from 'react';
import image from './image.jpeg';
import github from './GitHub-Mark-120px-plus.png';
import linkedin from './LI-In-Bug.png';
import insta from './240px-Instagram_icon.png';
import twitter from './logo-twitter-png-5860.png';

const NAV = ['about', 'experience', 'skills', 'work', 'contact'];

const SOCIALS = [
  { href: 'https://github.com/Chandra-Mauli-Sharma', img: github, alt: 'GitHub' },
  { href: 'https://www.linkedin.com/in/chandra-mauli-sharma-375b87200/', img: linkedin, alt: 'LinkedIn', wide: true },
  { href: 'https://www.instagram.com/chandra_mauli_sharma/', img: insta, alt: 'Instagram' },
  { href: 'https://twitter.com/Chandra65827611', img: twitter, alt: 'Twitter' },
];

const FOOTER = [
  { h: 'This page', links: [['About', '#about'], ['Experience', '#experience'], ['Skills', '#skills'], ['Work', '#work']] },
  { h: 'Projects', links: [['Storelight', '/storelight/'], ['Try Storelight', '/storelight/try/'], ['Storelight MCP server', '/storelight/mcp/'], ['EdgeLM', '/EdgeLM/']] },
  { h: 'Contact', links: [['Email', 'mailto:chandramaulisharma26@gmail.com'], ...SOCIALS.map(({ alt, href }) => [alt, href])] },
];

const STATS = [
  { n: 'SDE 1', label: 'backend engineer @ Purplle.com' },
  { n: '1', label: 'app live on Google Play' },
  { n: '∞', label: 'ideas in the pipeline' },
];

const ABOUT = [
  { ic: '🧩', h: 'Backend & systems', p: 'Scalable e-commerce services with NestJS and Node.js as an SDE at Purplle.com.' },
  { ic: '📱', h: 'Android apps', p: 'Native Android in Java and Kotlin, built for real users and real devices.' },
  { ic: '🎮', h: 'Games too', p: 'From gameplay logic to polish, I build games that feel good to play.' },
  { ic: '⚡', h: 'Ships to production', p: 'EdgeLM on Google Play and production services at work — I ship real things.' },
];

const SKILLS = [
  'NestJS', 'Node.js', 'TypeScript', 'REST APIs', 'Microservices', 'Scalable Systems',
  'Android', 'Java', 'Kotlin', 'JavaScript', 'React', 'C++', 'Firebase', 'On-device AI', 'Git',
];

// Add more roles here as your career grows.
const EXPERIENCE = [
  {
    role: 'Software Development Engineer 1',
    company: 'Purplle.com',
    period: 'Present',
    points: [
      'Build and maintain scalable backend services with NestJS and Node.js.',
      'Design and ship APIs that power a high-traffic e-commerce platform.',
      'Help architect reliable, scalable systems for e-commerce at scale.',
    ],
  },
];

const PROJECTS = [{
  title: 'EdgeLM',
  badge: 'Live on Google Play',
  kicker: 'AI that runs on your phone',
  description:
    'A shared, on-device AI runtime for Android. EdgeLM runs language models directly on the phone — private, offline, and shared by every app. Download a model once, and any EdgeLM-powered app can use it through a simple OpenAI-style streaming SDK.',
  tags: ['Android', 'Kotlin', 'On-device AI', 'LLM', 'SDK'],
  highlights: [
    { k: 'Private & offline', v: 'Prompts never leave the device' },
    { k: 'One shared runtime', v: 'Every app reuses a single model' },
    { k: 'OpenAI-style SDK', v: 'Stream tokens in a few lines' },
    { k: 'Live on Google Play', v: 'Shipped and installable today' },
  ],
  links: [
    { label: 'Visit website', url: 'https://chandra-mauli-sharma.github.io/EdgeLM/', primary: true },
    { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=ai.edgelm.runtime' },
  ],
}, {
  title: 'Storelight',
  badge: 'Live on npm',
  kicker: 'let AI work with your database, without giving it the keys',
  description:
    'A desktop client for MySQL, MariaDB, PostgreSQL, SQL Server, Oracle, SQLite, DuckDB, MotherDuck, ClickHouse, BigQuery, Snowflake, Trino, Amazon Athena, Amazon Redshift, Databricks, Google Spanner, SAP HANA, IBM Db2, InfluxDB, MongoDB, CouchDB, Qdrant, Neo4j, Cassandra, DynamoDB, Azure Cosmos DB, Firestore, Elasticsearch and Redis. Query and chart data, ask for a query in plain words, edit rows, compare databases and see why a query is slow, on macOS, Windows and Linux.',
  tags: ['TypeScript', 'Electron', 'React', 'SQL', 'MongoDB', 'Redis', 'AI', 'MCP'],
  highlights: [
    { k: 'Over 30 databases', v: 'One free app for all of them' },
    { k: 'You see every change first', v: 'Review a change before it is saved' },
    { k: 'Built-in AI access', v: 'MCP server, with your approval for changes' },
    { k: 'One command to install', v: 'npx storelight@latest' },
  ],
  links: [
    { label: 'Visit website', url: 'https://chandra-mauli-sharma.github.io/storelight/', primary: true },
    { label: 'Try it in your browser', url: 'https://chandra-mauli-sharma.github.io/storelight/try/' },
    { label: 'npm', url: 'https://www.npmjs.com/package/storelight' },
  ],
}];

function Socials() {
  return (
    <div className="socials">
      {SOCIALS.map((s) => (
        <a key={s.alt} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.alt}>
          <img src={s.img} alt={s.alt} className={s.wide ? 'social-icon wide' : 'social-icon'} />
        </a>
      ))}
    </div>
  );
}

function SecHead({ index, label }) {
  return (
    <div className="sec-head reveal">
      <span className="sec-index">{index}</span>
      <span className="sec-label">{label}</span>
    </div>
  );
}

function App() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = document.querySelectorAll('.reveal');
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <div className="App" id="top">
      <div className="grain" aria-hidden="true" />

      <nav className={scrolled ? 'nav scrolled' : 'nav'}>
        <div className="wrap">
          <a className="logo" href="#top">
            <span className="mark">CM</span>
            <span>Chandra Mauli Sharma</span>
          </a>
          <button className="nav-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
            <span /><span /><span />
          </button>
          <div className={open ? 'links open' : 'links'}>
            {NAV.map((l) => (
              <a key={l} href={`#${l}`} onClick={() => setOpen(false)}>{l}</a>
            ))}
            <a className="btn btn-p" href="#work" onClick={() => setOpen(false)}>View work</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero-sec" id="about">
        <div className="wrap hero">
          <div className="hero-copy">
            <span className="tagline reveal"><span className="dot" /> Backend · Android · Java Developer</span>
            <h1 className="reveal">Ideas, built into <span className="grad-text">real software</span>.</h1>
            <p className="sub reveal">
              I'm Chandra Mauli Sharma — a software engineer who builds scalable
              e-commerce backends with NestJS, and ships Android apps and games on the side.
            </p>
            <p className="current reveal"><span className="cur-dot" /> Currently <strong>SDE 1 @ Purplle.com</strong> — building scalable systems for e-commerce.</p>
            <div className="cta reveal">
              <a className="btn btn-p" href="#work">View work</a>
              <a className="btn btn-g" href="#contact">Get in touch →</a>
            </div>
            <div className="reveal"><Socials /></div>
          </div>
          <div className="heroart reveal">
            <div className="photo-frame">
              <img className="avatar" src={image} alt="Chandra Mauli Sharma" />
              <span className="photo-tag">Backend · Android</span>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div className="stats">
            {STATS.map((s, i) => (
              <div className="stat reveal" key={s.label} style={{ transitionDelay: `${i * 90}ms` }}>
                <b>{s.n}</b><span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ABOUT */}
      <section className="block">
        <div className="wrap">
          <SecHead index="01" label="What I do" />
          <h2 className="reveal">Build it, polish it, ship it.</h2>
          <p className="lead reveal">I like turning ideas into real, working software — and getting it into people's hands.</p>
          <div className="grid4">
            {ABOUT.map((a, i) => (
              <div className="feat reveal" key={a.h} style={{ transitionDelay: `${i * 70}ms` }}>
                <div className="ic">{a.ic}</div>
                <h3>{a.h}</h3>
                <p>{a.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="block" id="experience">
        <div className="wrap">
          <SecHead index="02" label="Experience" />
          <h2 className="reveal">Where I'm building.</h2>
          <p className="lead reveal">My current role and the systems I work on day to day.</p>
          <div className="exp-list">
            {EXPERIENCE.map((e) => (
              <article className="exp reveal" key={e.company + e.role}>
                <div className="exp-head">
                  <div>
                    <h3 className="exp-role">{e.role}</h3>
                    <span className="exp-co">{e.company}</span>
                  </div>
                  <span className="exp-period">{e.period}</span>
                </div>
                <ul className="exp-points">
                  {e.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="block" id="skills">
        <div className="wrap">
          <SecHead index="03" label="Toolkit" />
          <h2 className="reveal">Things I work with.</h2>
          <p className="lead reveal">The languages, frameworks, and tools I reach for most.</p>
          <div className="chips">
            {SKILLS.map((s, i) => (
              <span className="chip reveal" key={s} style={{ transitionDelay: `${i * 35}ms` }}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* WORK */}
      <section className="block" id="work">
        <div className="wrap">
          <SecHead index="04" label="Featured work" />
          <h2 className="reveal">The projects I'm proudest of.</h2>
          <p className="lead reveal">More on the way — here's what I'm building right now.</p>

          {PROJECTS.map((p) => (
            <article className="showcase reveal" key={p.title}>
              <div className="showcase-main">
                <span className="badge">{p.badge}</span>
                <h3 className="showcase-title">
                  {p.title} <span className="showcase-sub">— {p.kicker}</span>
                </h3>
                <p className="showcase-desc">{p.description}</p>
                <div className="tags">
                  {p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
                </div>
                <div className="project-links">
                  {p.links.map((l) => (
                    <a className={l.primary ? 'btn btn-p' : 'btn btn-g'} key={l.label}
                       href={l.url} target="_blank" rel="noopener noreferrer">{l.label} →</a>
                  ))}
                </div>
              </div>
              <div className="showcase-side">
                {p.highlights.map((h) => (
                  <div className="hl" key={h.k}>
                    <span className="hl-dot" />
                    <div>
                      <b>{h.k}</b>
                      <span>{h.v}</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="block" id="contact">
        <div className="wrap">
          <div className="band reveal">
            <h2>Let's build something.</h2>
            <p>Open to projects, collaborations, and good conversations. Reach out anytime.</p>
            <div className="cta">
              <a className="btn btn-p" href="mailto:chandramaulisharma26@gmail.com">Email me</a>
              <a className="btn btn-g" href="https://github.com/Chandra-Mauli-Sharma" target="_blank" rel="noopener noreferrer">GitHub →</a>
            </div>
            <Socials />
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          <div className="fgrid">
            <div>
              <a className="fname" href="#top">Chandra Mauli Sharma</a>
              <p>Backend engineer who also makes Android apps, games and developer tools.</p>
            </div>
            {FOOTER.map(({ h, links }) => (
              <div key={h}>
                <h3>{h}</h3>
                <ul>{links.map(([text, url]) => <li key={text}><a href={url}>{text}</a></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="fend">
            <span>© {new Date().getFullYear()} Chandra Mauli Sharma</span>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
