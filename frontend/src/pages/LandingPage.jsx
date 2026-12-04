import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/* ─── Config ───────────────────────────────────────────────────────────── */
// TODO: download this image, save it as /public/hero.webp and set HERO_IMG = '/hero.webp'
const HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC2yU1kz4FibSfGO1eWp7Rfc_Sd65Gr5cVrUqsk4m-84RHlwCXlr0Y9tw-dd3MRc6CCgsb-O7z3UGUROyFRtDYOayvxyMhtEnjyzUIHYBg6VRgvl3vcluG7GsAg7EUVWjPSmLAEmjw-PrlMDb3UaJV35JKl9KSiOUP91FzuBQzex3ynCkX5T5TWQLoisMJLnyj6JpmXWkDVJftfTpWGMeoiXPpPu9qdq58TFG-Bakfe';

const PAGE_SIZE = 6;
const EQ_GREEN = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
const EQ_GRAY = 'bg-surface-variant text-on-surface-variant border-transparent';

const NAV_LINKS = [
  ['Jobs', '#roles-section'],
  ['How it works', '#how-it-works'],
  ['For employers', '#employers'],
  ['FAQ', '#faq'],
];

const FOOTER_COLUMNS = [
  { title: 'Product', links: [['Open roles', '#roles-section'], ['How it works', '#how-it-works'], ['FAQ', '#faq']] },
  { title: 'Account', links: [['Log in', '/login'], ['Sign up', '/signin'], ['Post a role', '/signin']] },
  // TODO: create /terms and /privacy pages, or remove this column
  { title: 'Legal', links: [['Terms', '/terms'], ['Privacy', '/privacy']] },
];

const MODE_LABEL = { fulltime: 'Full-time', contract: 'Contract', lead: 'Fractional / Lead' };

const STACK_POS = [
  { scale: 1, y: 12 },
  { scale: 0.95, y: -16 },
  { scale: 0.9, y: -44 },
];
const STACK_EXIT = { y: 340, scale: 1, zIndex: 10 };
const STACK_ENTER = { y: -16, scale: 0.9 };

function FooterMeta({ meta }) {
  if (meta.type === 'recruiter') return <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /><span className="truncate">{meta.text}</span></>;
  if (meta.type === 'badge') return <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-mono text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">{meta.text}</span>;
  if (meta.type === 'icon') return <div className="flex items-center gap-1"><span className="material-symbols-outlined text-xs text-on-surface-variant" aria-hidden="true">{meta.icon}</span><span>{meta.text}</span></div>;
  if (meta.type === 'dot') return <div className="flex items-center gap-1"><span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} /><span>{meta.text}</span></div>;
  return <span className="truncate">{meta.text}</span>;
}

function RoleCardBody({ job, interactive, isBookmarked, onToggleBookmark }) {
  return (
    <div className="flex h-full w-full flex-col gap-4 p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-serif text-xl font-bold shrink-0 ring-1 ring-black/5"
            style={{ backgroundColor: job.logoBg, color: job.logoColor }}
          >
            {job.logoText}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-on-surface truncate">{job.company}</span>
              {job.verified && (
                <span className="material-symbols-outlined text-sm text-emerald-500" aria-label="Verified" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              )}
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium">Posted {job.timeAgo}</span>
          </div>
        </div>

        {interactive && (
          <button
            type="button"
            aria-label={isBookmarked ? `Remove ${job.title} from bookmarks` : `Bookmark ${job.title}`}
            aria-pressed={isBookmarked}
            className={`p-2 rounded-full transition-colors shrink-0 ${isBookmarked ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant'}`}
            onClick={() => onToggleBookmark(job.id)}
          >
            <span className="material-symbols-outlined text-lg" style={isBookmarked ? { fontVariationSettings: "'FILL' 1" } : {}}>bookmark</span>
          </button>
        )}
      </div>

      {/* Title + meta */}
      <div className="space-y-1.5">
        <h3 className="font-serif text-xl sm:text-2xl font-normal text-on-surface tracking-tight leading-snug line-clamp-2">{job.title}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-on-surface-variant" aria-hidden="true">{job.location.includes('Hybrid') ? 'apartment' : 'public'}</span>
            {job.location}
          </span>
          <span className="w-1 h-1 rounded-full bg-line" aria-hidden="true" />
          <span>{MODE_LABEL[job.mode]}</span>
        </div>
      </div>

      {/* Compensation */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface border border-line px-4 py-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-0.5">Compensation</div>
          <div className="font-serif text-2xl text-on-surface leading-none">{job.salaryText}</div>
        </div>
        <span className={`font-mono text-[10px] px-2.5 py-1 rounded-full font-semibold border ${job.equityStyle}`}>{job.equityText}</span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {job.tags.slice(0, 3).map((tag) => (
          <span key={tag.name} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${tag.type === 'badge' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800' : 'bg-surface-variant text-on-surface-variant font-mono'}`}>
            {tag.name}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant min-w-0"><FooterMeta meta={job.footerMeta} /></div>
        <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 text-[11px] font-semibold">
          <span className="relative flex w-1.5 h-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          Open
        </span>
      </div>
    </div>
  );
}

function RoleStack({ jobs, bookmarkedJobs, onToggleBookmark }) {
  const [n, setN] = useState(0); // total advances; also keeps motion keys unique
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = jobs.length;
  const visible = Math.min(3, count);

  useEffect(() => { setN(0); }, [jobs]);

  useEffect(() => {
    if (paused || reduce || count < 2) return;
    const t = setInterval(() => setN((p) => p + 1), 4500);
    return () => clearInterval(t);
  }, [paused, reduce, count]);

  const cards = Array.from({ length: visible }, (_, k) => ({ key: n + k, job: jobs[(n + k) % count] }));

  return (
    <div
      className="flex flex-col items-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[400px] w-full max-w-[560px] overflow-hidden">
        <AnimatePresence initial={false}>
          {cards.map(({ key, job }, index) => (
            <motion.div
              key={key}
              initial={index > 0 && index === visible - 1 ? STACK_ENTER : undefined}
              animate={STACK_POS[index]}
              exit={index === 0 ? STACK_EXIT : undefined}
              transition={reduce ? { duration: 0 } : { type: 'spring', duration: 1, bounce: 0 }}
              style={{ zIndex: 3 - index, left: '50%', x: '-50%', bottom: 0 }}
              aria-hidden={index > 0}
              className={`absolute h-[330px] w-[min(92vw,512px)] overflow-hidden rounded-t-3xl border-x border-t border-line bg-surface-bright shadow-xl will-change-transform ${index > 0 ? 'pointer-events-none' : ''}`}
            >
              <div className="h-1 w-full" style={{ background: job.logoBg }} />
              <RoleCardBody
                job={job}
                interactive={index === 0}
                isBookmarked={bookmarkedJobs.includes(job.id)}
                onToggleBookmark={onToggleBookmark}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─── Data ─────────────────────────────────────────────────────────────── */
// salaryUsd = top of the band in $k (for sorting), postedHrs = hours since posted,
// mode = 'fulltime' | 'contract' | 'lead'
const INITIAL_JOBS = [
  {
    id: 1, company: 'Linear', logoText: 'L', logoBg: '#0F172A', logoColor: '#fff',
    verified: true, location: 'Remote (US / EU)', timeAgo: '2h ago', postedHrs: 2, mode: 'fulltime',
    title: 'Senior Product Designer, Design Systems',
    salaryText: '$175k – $220k', salaryUsd: 220, equityText: '0.25% eq', equityStyle: EQ_GREEN,
    description: 'Own component library & tokens for hundreds of thousands of engineering teams.',
    tags: [{ name: 'Figma', type: 'tech' }, { name: 'Design Systems', type: 'tech' }, { name: 'React', type: 'tech' }, { name: '4-day opt', type: 'badge' }],
    footerMeta: { type: 'recruiter', text: 'Elena (Lead) • <1h reply' },
    actionType: 'chat_quick',
  },
  {
    id: 2, company: 'Supabase', logoText: 'S', logoBg: '#005338', logoColor: '#fff',
    verified: true, location: 'Worldwide Remote', timeAgo: 'Today', postedHrs: 12, mode: 'fulltime',
    title: 'Staff Frontend Engineer (Studio)',
    salaryText: '$190k – $240k', salaryUsd: 240, equityText: 'Competitive eq', equityStyle: EQ_GRAY,
    description: 'Lead the Supabase Studio dashboard. Build resilient real-time table editors.',
    tags: [{ name: 'Next.js 15', type: 'tech' }, { name: 'TypeScript', type: 'tech' }, { name: 'Tailwind CSS', type: 'tech' }, { name: 'Postgres', type: 'tech' }],
    footerMeta: { type: 'badge', text: '1-Click Apply' },
    actionType: 'chat_apply_now',
  },
  {
    id: 3, company: 'Raycast', logoText: 'R', logoBg: '#FEE2E2', logoColor: '#991B1B',
    verified: true, location: 'London, UK (Hybrid)', timeAgo: '1d ago', postedHrs: 24, mode: 'fulltime',
    title: 'Founding PM, Developer Platform',
    salaryText: '£115k – £145k', salaryUsd: 185, equityText: '0.6% eq', equityStyle: EQ_GREEN,
    description: 'Define the roadmap for the Extensions API and an ecosystem of 10,000+ indie developers.',
    tags: [{ name: 'DevTools', type: 'tech' }, { name: 'Node.js', type: 'tech' }, { name: 'Strategy', type: 'tech' }],
    footerMeta: { type: 'icon', icon: 'group', text: 'Reports to CEO' },
    actionType: 'quick_apply_only',
  },
  {
    id: 4, company: 'Anthropic', logoText: 'A', logoBg: '#FEF3C7', logoColor: '#78350F',
    verified: true, location: 'San Francisco (Hybrid)', timeAgo: '2d ago', postedHrs: 48, mode: 'fulltime',
    title: 'Lead AI/ML Research Engineer',
    salaryText: '$260k – $360k', salaryUsd: 360, equityText: 'Tier-1 eq', equityStyle: EQ_GREEN,
    description: 'Build high-throughput distributed GPU clusters and optimize tensor parallelism.',
    tags: [{ name: 'PyTorch', type: 'tech' }, { name: 'CUDA', type: 'tech' }, { name: 'Distributed', type: 'tech' }],
    footerMeta: { type: 'dot', dotColor: 'bg-emerald-500', text: 'Visa O-1/H-1B' },
    actionType: 'apply_directly',
  },
  {
    id: 5, company: 'Vercel', logoText: '▲', logoBg: '#0F172A', logoColor: '#fff',
    verified: true, location: 'Remote (Worldwide)', timeAgo: '3d ago', postedHrs: 72, mode: 'contract',
    title: 'Senior Brand & Motion Designer (Next.js Conf)',
    salaryText: '$160k – $195k', salaryUsd: 195, equityText: 'Standard eq', equityStyle: EQ_GRAY,
    description: 'Craft 3D graphics, keynote launch animations and motion identities for Next.js.',
    tags: [{ name: '3D / WebGL', type: 'tech' }, { name: 'Motion Graphics', type: 'tech' }, { name: 'After Effects', type: 'tech' }, { name: 'Figma', type: 'tech' }],
    footerMeta: { type: 'text_only', text: 'Portfolio required • 48h review' },
    actionType: 'quick_apply_only',
  },
  {
    id: 6, company: 'Northwind Labs', logoText: 'N', logoBg: '#DBEAFE', logoColor: '#1E3A8A',
    verified: true, location: 'Remote (EU)', timeAgo: '5h ago', postedHrs: 5, mode: 'fulltime',
    title: 'Senior Rust Engineer, Distributed Systems',
    salaryText: '$200k – $250k', salaryUsd: 250, equityText: '0.2% eq', equityStyle: EQ_GREEN,
    description: 'Build the storage engine behind a multi-region database. Own correctness and latency.',
    tags: [{ name: 'Rust', type: 'tech' }, { name: 'Distributed Systems', type: 'tech' }, { name: 'Kubernetes', type: 'tech' }],
    footerMeta: { type: 'text_only', text: 'Take-home • 5 day review' },
    actionType: 'quick_apply_only',
  },
  {
    id: 7, company: 'Lumen AI', logoText: 'Lu', logoBg: '#EDE9FE', logoColor: '#5B21B6',
    verified: true, location: 'Worldwide Remote', timeAgo: '8h ago', postedHrs: 8, mode: 'fulltime',
    title: 'Staff Engineer, AI / LLM Systems',
    salaryText: '$210k – $270k', salaryUsd: 270, equityText: '0.3% eq', equityStyle: EQ_GREEN,
    description: 'Design the evaluation and serving layer for LLM products used by thousands of teams.',
    tags: [{ name: 'Python', type: 'tech' }, { name: 'LLM Evals', type: 'tech' }, { name: 'AI / LLM Systems', type: 'tech' }],
    footerMeta: { type: 'badge', text: '1-Click Apply' },
    actionType: 'chat_apply_now',
  },
  {
    id: 8, company: 'Orbit', logoText: 'O', logoBg: '#FFEDD5', logoColor: '#9A3412',
    verified: true, location: 'Remote (US)', timeAgo: '1d ago', postedHrs: 30, mode: 'lead',
    title: 'Founding Designer',
    salaryText: '$140k – $180k', salaryUsd: 180, equityText: '1.0% eq', equityStyle: EQ_GREEN,
    description: 'Be the first designer at a seed-stage startup. Shape brand, product and design culture.',
    tags: [{ name: 'Figma', type: 'tech' }, { name: 'Brand', type: 'tech' }, { name: 'Prototyping', type: 'tech' }],
    footerMeta: { type: 'icon', icon: 'group', text: 'Reports to CEO' },
    actionType: 'quick_apply_only',
  },
];

const HERO_SCENARIOS = [
  {
    q: "I'm tired of interviewing for roles that never share the pay.",
    a: 'Every listing shows its salary band and equity up front. Compare roles before you apply.',
    href: '#roles-section',
  },
  {
    q: 'I applied three weeks ago and heard nothing back.',
    a: 'Message the hiring lead directly. Replies average 1.4 hrs, with no ATS in between.',
    href: '#how-it-works',
  },
  {
    q: 'Did anyone even read my application?',
    a: 'Track every stage: Received, Screening, Technical, Offer. You always know where you are.',
    href: '#how-it-works',
  },
];

function HeroQA() {
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const s = HERO_SCENARIOS[i];

  // wait for the hero image to finish animating in, then start
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1800);
    return () => clearTimeout(t);
  }, []);

  // only start cycling once ready
  useEffect(() => {
    if (!ready) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const t = setTimeout(() => setI((p) => (p + 1) % HERO_SCENARIOS.length), 6000);
    return () => clearTimeout(t);
  }, [i, ready]);

  if (!ready) return null;





  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Live badge */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-5 flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-950/40 backdrop-blur-md border border-white/20 text-white font-mono text-[11px] font-semibold">
        <span className="relative flex w-2 h-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
          <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400" />
        </span>
        {ROLE_COUNT} roles live
      </div>

      {/* Conversation */}
      {/* Conversation (centered in the visible area, above the search dock) */}
      <div className="absolute inset-x-0 top-0 bottom-14 flex items-center justify-center px-4">
        <div className="w-full max-w-lg flex flex-col gap-3">
          <div
            key={`q${i}`}
            className="anim-fade-up self-end max-w-[88%] sm:max-w-[80%] flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-stone-950 text-stone-100 text-xs sm:text-sm leading-snug shadow-2xl"
          >
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
            <span>{s.q}</span>
          </div>

          <div
            key={`a${i}`}
            className="anim-fade-up self-start max-w-[88%] sm:max-w-[80%] flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-surface-bright text-on-surface border border-line text-xs sm:text-sm leading-snug shadow-2xl"
            style={{ animationDelay: '0.6s' }}
          >
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
            <div>
              <p>{s.a}</p>
              <a
                href={s.href}
                className="pointer-events-auto inline-block mt-2 font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300"
              >
                See how
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// Stats are derived from the data so they never contradict the cards
const ROLE_COUNT = INITIAL_JOBS.length;
const COMPANY_COUNT = new Set(INITIAL_JOBS.map((j) => j.company)).size;
const SKILL_COUNT = new Set(INITIAL_JOBS.flatMap((j) => j.tags.filter((t) => t.type === 'tech').map((t) => t.name))).size;

// Dummy wordmarks for the logo strip (swap for real SVG logos later)
const LOGOS = [
  {
    name: 'Linear', node: (
      <span className="flex items-center gap-2">
        <svg className="w-5 h-5 fill-current" viewBox="0 0 100 100" aria-hidden="true"><path d="M1.21 68.32L31.68 98.79a5.95 5.95 0 008.41 0L98.79 40.09a5.95 5.95 0 000-8.41L68.32 1.21a5.95 5.95 0 00-8.41 0L1.21 59.91a5.95 5.95 0 000 8.41zm14.18-4.2L64.12 15.39l20.49 20.49L35.88 84.61 15.39 64.12z" /></svg>
        <span className="font-sans font-semibold text-xl tracking-tight">Linear</span>
      </span>
    )
  },
  {
    name: 'Supabase', node: (
      <span className="flex items-center gap-2">
        <svg className="w-5 h-5 fill-current" viewBox="0 0 109 113" aria-hidden="true"><path d="M63.7 110.3c-2.3 3.1-7.4 1.5-7.4-2.4V68.4H9.9c-4 0-6.1-4.8-3.3-7.7L60.5 2.6c2.4-2.5 6.6-.9 6.6 2.6v39.5h46.9c4 0 6.1 4.8 3.3 7.7l-53.6 57.9z" /></svg>
        <span className="font-sans font-semibold text-xl tracking-tight">Supabase</span>
      </span>
    )
  },
  {
    name: 'Raycast', node: (
      <span className="flex items-center gap-2.5">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
        <span className="font-mono text-sm tracking-[0.25em] uppercase">Raycast</span>
      </span>
    )
  },
  {
    name: 'Anthropic', node: (
      <span className="font-serif text-2xl tracking-wide [font-variant:small-caps]">Anthropic</span>
    )
  },
  {
    name: 'Vercel', node: (
      <span className="flex items-center gap-2">
        <svg className="w-4 h-4 fill-current" viewBox="0 0 1155 1000" aria-hidden="true"><path d="m577.3 0 577.4 1000H0z" /></svg>
        <span className="font-sans font-semibold text-xl tracking-tight">Vercel</span>
      </span>
    )
  },
  {
    name: 'Northwind Labs', node: (
      <span className="relative inline-block font-serif italic text-2xl">
        Northwind
        <svg className="absolute left-0 -bottom-2 w-full h-2" viewBox="0 0 100 8" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 6 Q50 -2 98 5" /></svg>
      </span>
    )
  },
  {
    name: 'Lumen AI', node: (
      <span className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-current flex items-center justify-center" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-[#FAF8F5]" />
        </span>
        <span className="font-mono text-sm tracking-[0.3em] uppercase">Lumen</span>
      </span>
    )
  },
  {
    name: 'Orbit', node: (
      <span className="font-sans font-black text-3xl tracking-tighter lowercase">orbit<span className="font-bold">+</span></span>
    )
  },
];

const STEPS = [
  { title: 'Create your profile', icon: 'person', desc: 'Add your skills, experience and salary floor once. Reuse it for every application.', chip: 'Takes ~3 minutes' },
  { title: 'Find verified roles', icon: 'search', desc: 'Every listing shows a salary band and equity up front. No guessing.', chip: `${ROLE_COUNT} open roles` },
  { title: 'Chat with hiring teams', icon: 'forum', desc: 'Message recruiters and engineering leads directly, without an ATS in between.', chip: 'Median reply: 1.4 hrs' },
  { title: 'Track every stage', icon: 'timeline', desc: 'See exactly where you stand: Received, Screening, Technical, Offer.', chip: 'Zero ghosting' },
];

const REVIEWS = [
  {
    name: 'Aarav Mehta', role: 'Frontend Engineer', company: 'Fintech startup', initials: 'AM', bg: '#E0E7FF', color: '#3730A3',
    quote: 'Every listing showed the salary upfront. I stopped wasting weeks on interviews that were never going to pay what I needed.',
  },
  {
    name: 'Sara Khan', role: 'Product Designer', company: 'Design studio', initials: 'SK', bg: '#FEF3C7', color: '#78350F',
    quote: "I messaged a hiring lead directly and had a reply within the hour. No black hole, no 'we'll get back to you'.",
  },
  {
    name: 'Rohan Patil', role: 'Backend Engineer', company: 'SaaS company', initials: 'RP', bg: '#D1FAE5', color: '#065F46',
    quote: 'Seeing exactly which stage my application was in changed everything. I always knew where I stood.',
  },
];

const FAQS = [
  { q: 'Are these real job listings?', a: 'No. JobHub is a portfolio project, so the roles, companies and reviews on this page are sample data that demonstrate how the product works.' },
  { q: 'How does salary transparency work?', a: 'Every listing is built to show a salary band and equity up front, so you can compare roles without guessing.' },
  { q: 'Can I message hiring teams directly?', a: 'That is the idea. Candidates can chat with recruiters and engineering leads instead of sending applications into an ATS.' },
  { q: 'Is it free for candidates?', a: 'Yes. Creating a talent profile and applying to roles is free.' },
];

const EMPLOYER_POINTS = [
  'Post a role with a clear salary band',
  'Reach candidates who filter by compensation',
  'Reply in chat and move people through visible stages',
];

/* ─── Helpers ──────────────────────────────────────────────────────────── */
const tokenize = (s) => s.toLowerCase().split(/[^a-z0-9.+#]+/).filter(Boolean);

/* ─── Sticky steps hook ─────────────────────────────────────────────────── */
function useStickySteps(count) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      // On mobile the section is not sticky, so there is nothing to track
      if (window.innerWidth < 768 || total <= 0) {
        setActive(0);
        return;
      }
      const progress = Math.min(Math.max(-el.getBoundingClientRect().top / total, 0), 0.999);
      setActive(Math.floor(progress * count));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [count]);

  return { ref, active };
}

/* ─── Animated counter hook ─────────────────────────────────────────────── */
function useCountUp(target, duration = 1800, startOnMount = true) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!startOnMount) {
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setStarted(true); },
        { threshold: 0.3 }
      );
      if (ref.current) observer.observe(ref.current);
      return () => observer.disconnect();
    }
    setStarted(true);
  }, [startOnMount]);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setCount(Math.floor(start));
      if (start >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return { count, ref };
}

/* ─── Scroll-reveal hook ─────────────────────────────────────────────────── */
function useScrollReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── Small shared pieces ───────────────────────────────────────────────── */
const H2 = ({ children, className = '' }) => (
  <h2 className={`font-serif text-3xl sm:text-4xl font-normal tracking-tight text-on-surface ${className}`}>{children}</h2>
);

const NavLink = ({ href, className, children, onClick }) =>
  href.startsWith('#') ? (
    <a href={href} className={className} onClick={onClick}>{children}</a>
  ) : (
    <Link to={href} className={className} onClick={onClick}>{children}</Link>
  );


function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg className="w-6 h-6 text-on-surface" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 13l7-7 7 7" stroke="currentColor" />
        <path d="M5 19.5l7-7 7 7" className="stroke-indigo-600 dark:stroke-indigo-400" />
      </svg>
      <span className="text-xl font-medium tracking-tight leading-none text-on-surface">JobHub</span>
    </span>
  );
}
/* ─── Component ─────────────────────────────────────────────────────────── */
const LandingPage = () => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobMode, setJobMode] = useState('all');
  const [sortBy, setSortBy] = useState('Highest compensation');
  const [bookmarkedJobs, setBookmarkedJobs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState(null);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [activeReview, setActiveReview] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const toastTimer = useRef(null);

  const nextReview = () => setActiveReview((p) => (p + 1) % REVIEWS.length);

  // animated counters
  const roles = useCountUp(ROLE_COUNT, 1200, false);
  const companies = useCountUp(COMPANY_COUNT, 1200, false);
  const skills = useCountUp(SKILL_COUNT, 1200, false);

  // section reveals
  const jobsReveal = useScrollReveal();
  const bentoReveal = useScrollReveal();
  const bannerReveal = useScrollReveal();

  const stepsScroll = useStickySteps(STEPS.length);

  useEffect(() => {
    const t = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);


  const showToast = (msg) => {
    clearTimeout(toastTimer.current);
    setToastMessage(msg);
    toastTimer.current = setTimeout(() => setToastMessage(null), 3200);
  };

  const toggleBookmark = (id) => {
    const wasBookmarked = bookmarkedJobs.includes(id);
    setBookmarkedJobs((prev) => (wasBookmarked ? prev.filter((j) => j !== id) : [...prev, id]));
    showToast(wasBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks');
  };

  /* ─── Filter + sort ─── */
  const filteredJobs = useMemo(() => {
    const words = tokenize(keyword);
    const loc = location.trim().toLowerCase();
    const wantsRemote = loc.includes('remote') || loc.includes('worldwide');

    let list = INITIAL_JOBS.filter((job) => {
      const haystack = [job.title, job.company, job.description, ...job.tags.map((t) => t.name)].join(' ').toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return false;
      if (jobMode !== 'all' && job.mode !== jobMode) return false;
      if (loc) {
        const jl = job.location.toLowerCase();
        if (!(jl.includes(loc) || (wantsRemote && /remote|worldwide/.test(jl)))) return false;
      }
      return true;
    });

    if (sortBy === 'Highest compensation') list = [...list].sort((a, b) => b.salaryUsd - a.salaryUsd);
    else if (sortBy === 'Recently posted') list = [...list].sort((a, b) => a.postedHrs - b.postedHrs);
    return list;
  }, [keyword, location, jobMode, sortBy]);

  /* ─── Pagination ─── */
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pagedJobs = filteredJobs.slice(pageStart, pageStart + PAGE_SIZE);

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, location, jobMode, sortBy]);

  const goToPage = (p) => {
    setCurrentPage(Math.min(Math.max(p, 1), totalPages));
    document.getElementById('roles-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  /* ─── Inline global styles ─── */
  const globalStyles = `
    html { scroll-behavior: smooth; }
    section[id] { scroll-margin-top: 5rem; }

    @keyframes fadeUp   { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
    @keyframes scaleIn  { from { opacity:0; transform:scale(0.95); }      to { opacity:1; transform:scale(1); } }
    @keyframes progress { from { width:0; } to { width:100%; } }

    .anim-fade-up  { animation: fadeUp  0.65s cubic-bezier(.22,1,.36,1) both; }
    .anim-scale-in { animation: scaleIn 0.55s cubic-bezier(.22,1,.36,1) both; }
    .anim-progress { animation: progress 6s linear forwards; }

    @keyframes companies { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    .company-track { display: flex; width: max-content; animation: companies 40s linear infinite; }
    .company-viewport:hover .company-track,
    .company-viewport:focus-within .company-track { animation-play-state: paused; }

    .hero-glow { background: radial-gradient(ellipse 60% 40% at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%); }
    .card-hover { transition: transform 0.2s cubic-bezier(.22,1,.36,1), box-shadow 0.2s ease; }
    .card-hover:hover { transform: translateY(-3px); box-shadow: 0 20px 40px -12px rgba(0,0,0,0.12); }
    .glass { background: rgba(255,255,255,0.85); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
    .dark .glass { background: rgba(19,43,54,0.88); }
    .stat-gradient { background: linear-gradient(135deg, #f8fafc 0%, #fff 100%); }
    .dark .stat-gradient { background: linear-gradient(135deg, #0e232d 0%, #132b36 100%); }

    .reveal { opacity:0; transform:translateY(32px); transition: opacity 0.7s cubic-bezier(.22,1,.36,1), transform 0.7s cubic-bezier(.22,1,.36,1); }
    .reveal.visible { opacity:1; transform:translateY(0); }
    .reveal-delay-1 { transition-delay: 0.1s; }
    .reveal-delay-2 { transition-delay: 0.2s; }
    .reveal-delay-3 { transition-delay: 0.3s; }
    .reveal-delay-4 { transition-delay: 0.4s; }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .company-viewport { overflow-x: auto; }
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .reveal { opacity: 1; transform: none; }
    }
  `;

  const stats = [
    { ref: roles.ref, count: roles.count, label: 'Open roles' },
    { ref: companies.ref, count: companies.count, label: 'Hiring companies' },
    { ref: skills.ref, count: skills.count, label: 'Skills covered' },
  ];

  return (
    <div className="bg-surface font-sans text-on-surface antialiased selection:bg-indigo-100 dark:selection:bg-indigo-900 min-h-screen overflow-x-clip">
      <style>{globalStyles}</style>

      {/* Toast */}
      {toastMessage && (
        <div role="status" className="fixed bottom-6 right-6 z-[100] bg-stone-900 dark:bg-surface-bright text-white dark:text-on-surface px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-sm border border-stone-700 dark:border-line anim-scale-in">
          <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Header ── */}
      <header
        className={`absolute top-0 left-0 right-0 z-50 border-b ${menuOpen ? 'glass border-line' : 'bg-transparent border-transparent'
          }`}
      >
        <div className="h-16 max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-10">
            <Link className="flex items-center gap-3" to="/">
              <Logo />
            </Link>
            <nav className="hidden md:flex items-center gap-7" aria-label="Main">
              {NAV_LINKS.map(([label, href]) => (
                <a key={label} href={href} className="text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors">{label}</a>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Link className="hidden sm:inline-block px-4 py-1.5 text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors" to="/login">
              Log in
            </Link>
            <Link className="px-4 py-2 text-sm font-semibold bg-stone-900 dark:bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors" to="/signin">
              Sign up free
            </Link>
            <button
              type="button"
              className="md:hidden p-2 -mr-2 rounded-full text-on-surface hover:bg-surface-variant"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden border-t border-line py-2 flex flex-col bg-surface-bright/95" aria-label="Mobile">
            {[...NAV_LINKS, ['Log in', '/login']].map(([label, href]) => (
              <NavLink
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-sm font-medium text-on-surface border-b border-line last:border-0"
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="w-full pt-16 min-h-screen">
        {/* ── HERO ── */}
        <section className="relative max-w-7xl mx-auto pt-16 pb-12 w-full">
          <div className="hero-glow absolute inset-x-0 top-0 h-72 pointer-events-none" />

          <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 relative z-10">
            <h1
              className={`font-serif text-5xl sm:text-6xl lg:text-7xl font-normal text-on-surface tracking-tight leading-[1.06] text-balance mb-5 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.1s' }}
            >
              Every dream role,{' '}
              <span className="text-indigo-600 dark:text-indigo-400 italic font-light">discovered</span>
              {' '}with clarity.
            </h1>

            <p
              className={`font-sans text-on-surface-variant text-lg sm:text-xl leading-relaxed text-balance max-w-2xl font-normal mb-8 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.22s' }}
            >
              A calm career platform for engineers, designers, and leaders.
              Salaries up front, direct chat with hiring teams, and{' '}
              <span className="font-semibold text-on-surface">zero ghosting.</span>
            </p>

            <div
              className={`flex flex-wrap items-center justify-center gap-3 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.34s' }}
            >
              <a
                className="group px-7 py-3 rounded-full bg-stone-900 dark:bg-indigo-600 text-stone-50 font-semibold text-sm hover:bg-indigo-700 transition-colors active:scale-[0.97] flex items-center gap-2"
                href="#roles-section"
              >
                Explore open roles
                <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </a>
              <Link
                className="px-6 py-3 rounded-full border-2 border-line text-on-surface font-semibold text-sm hover:border-on-surface transition-colors"
                to="/signin"
              >
                Post a role
              </Link>
            </div>
          </div>

          {/* ── Hero image ── */}
          <div
            className={`relative w-full max-w-6xl mx-auto ${heroLoaded ? 'anim-scale-in' : 'opacity-0'}`}
            style={{ animationDelay: '0.45s' }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-line h-[360px] sm:h-[420px] lg:h-[460px]">
              <img
                alt="Sunrise over a mountain ridge"
                className="w-full h-full object-cover object-center saturate-[1.08] brightness-[0.96]"
                src={HERO_IMG}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/10 to-transparent" />


              <HeroQA />

            </div>

            {/* ── Search dock ── */}
            <div className="relative -mt-14 max-w-4xl mx-auto px-4 z-20">
              <form
                className="glass rounded-2xl sm:rounded-full shadow-2xl border border-line p-2 sm:p-2.5 flex flex-col sm:flex-row items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById('roles-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="w-full sm:flex-1 flex items-center gap-3 px-4 py-2.5 rounded-full hover:bg-surface-variant/50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-xl" aria-hidden="true">search</span>
                  <input
                    aria-label="Role, keyword, or tech stack"
                    className="w-full !bg-transparent text-sm !text-on-surface placeholder:text-on-surface-variant focus:outline-none font-medium !border-none !ring-0"
                    placeholder="Role, keyword, or tech stack..."
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>
                <div className="hidden sm:block h-6 w-px bg-line" />
                <div className="w-full sm:flex-1 flex items-center gap-3 px-4 py-2.5 rounded-full hover:bg-surface-variant/50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-xl" aria-hidden="true">location_on</span>
                  <input
                    aria-label="Location"
                    className="w-full !bg-transparent text-sm !text-on-surface placeholder:text-on-surface-variant focus:outline-none font-medium !border-none !ring-0"
                    placeholder="Location or Remote..."
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="hidden sm:block h-6 w-px bg-line" />
                <div className="w-full sm:w-auto flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface-variant/50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-lg" aria-hidden="true">work_outline</span>
                  <select
                    aria-label="Job type"
                    className="!bg-transparent text-sm !text-on-surface font-medium cursor-pointer focus:outline-none !border-none !ring-0"
                    value={jobMode}
                    onChange={(e) => setJobMode(e.target.value)}
                  >
                    <option value="all" className="bg-surface-bright text-on-surface">All types</option>
                    <option value="fulltime" className="bg-surface-bright text-on-surface">Full-time</option>
                    <option value="contract" className="bg-surface-bright text-on-surface">Contract</option>
                    <option value="lead" className="bg-surface-bright text-on-surface">Fractional / Lead</option>
                  </select>
                </div>
                <button
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.97] shrink-0"
                  type="submit"
                >
                  <span>Search roles</span>
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 px-2">
                <span className="text-[11px] text-on-surface-variant font-semibold">Trending:</span>
                {['Design Systems', 'Staff Engineer', 'AI / LLM Systems', 'Rust', 'Founding Designer', 'Distributed Systems'].map((chip) => (
                  <button
                    key={chip}
                    className="px-3 py-1 rounded-full bg-surface-bright border border-line hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 dark:hover:text-indigo-300 text-xs text-on-surface-variant font-medium transition-colors"
                    type="button"
                    onClick={() => {
                      setKeyword(chip);
                      document.getElementById('roles-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Stats ── */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div
                key={stat.label}
                ref={stat.ref}
                className="stat-gradient rounded-2xl border border-line p-5 text-center"
              >
                <div className="font-serif text-3xl sm:text-4xl font-normal text-on-surface mb-1 tabular-nums">
                  {stat.count.toLocaleString()}
                </div>
                <div className="text-xs text-on-surface-variant font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Logo strip ── */}
        <section id="companies" className="py-14">
          <p className="text-center text-sm text-on-surface-variant mb-10">Teams hiring on JobHub right now</p>

          <div
            className="company-viewport overflow-hidden"
            style={{
              WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
              maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
            }}
          >
            <ul className="company-track items-center">
              {[0, 1].map((copy) => (
                <li key={copy} className="contents" aria-hidden={copy === 1}>
                  <ul className="flex items-center gap-16 pr-16">
                    {LOGOS.map((logo) => (
                      <li
                        key={logo.name}
                        aria-label={copy === 0 ? logo.name : undefined}
                        className="shrink-0 text-on-surface-variant hover:text-on-surface transition-colors"
                      >
                        {logo.node}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── How it works (scroll steps) ── */}
        <section
          id="how-it-works"
          ref={stepsScroll.ref}
          className="relative md:h-[var(--runway)]"
          style={{ '--runway': `${STEPS.length * 45 + 40}vh` }}
        >
          <div className="md:sticky md:top-0 md:h-screen flex items-center py-16 md:py-0">
            <div className="max-w-7xl mx-auto w-full grid md:grid-cols-2 gap-10 lg:gap-16 items-center">

              {/* Left: steps */}
              <div>
                <H2 className="mb-3">How JobHub works</H2>
                <p className="text-sm text-on-surface-variant leading-relaxed max-w-sm mb-8">
                  From profile to offer in four simple steps.
                </p>

                <div className="border-t border-line">
                  {STEPS.map((step, i) => {
                    const isActive = stepsScroll.active === i;
                    return (
                      <div key={step.title} className="border-b border-line py-4">
                        <div className={`flex items-center gap-3 transition-colors duration-300 ${isActive ? 'text-on-surface' : 'text-on-surface-variant/60 max-md:text-on-surface'}`}>
                          <span className={`font-mono text-xs ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>0{i + 1}</span>
                          <span className="text-sm font-medium">{step.title}</span>
                        </div>
                        {/* Mobile: always expanded. Desktop: only the active step */}
                        <div
                          className={`grid transition-all duration-500 ${isActive
                            ? 'grid-rows-[1fr] opacity-100 mt-3'
                            : 'md:grid-rows-[0fr] md:opacity-0 max-md:grid-rows-[1fr] max-md:opacity-100 max-md:mt-3'
                            }`}
                        >
                          <p className="overflow-hidden text-sm text-on-surface-variant leading-relaxed max-w-sm pl-8">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: pinned visual (desktop only) */}
              <div className="hidden md:flex relative h-[420px] lg:h-[460px] rounded-3xl overflow-hidden border border-line shadow-xl bg-gradient-to-br from-indigo-100 via-amber-50 to-stone-200 dark:from-indigo-950 dark:via-spencePrimary dark:to-spenceDarker items-center justify-center">
                <div
                  key={stepsScroll.active}
                  className="anim-scale-in bg-surface-bright rounded-2xl shadow-2xl border border-line p-6 w-[78%] max-w-xs text-center space-y-3"
                >
                  <div className="w-11 h-11 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <span className="material-symbols-outlined">{STEPS[stepsScroll.active].icon}</span>
                  </div>
                  <div className="font-serif text-lg text-on-surface">{STEPS[stepsScroll.active].title}</div>
                  <span className="inline-block font-mono text-[10px] px-2.5 py-1 rounded-full font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                    {STEPS[stepsScroll.active].chip}
                  </span>
                  <div className="text-[11px] text-on-surface-variant font-mono">{stepsScroll.active + 1} / {STEPS.length}</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── Jobs ── */}
        <section
          id="roles-section"
          ref={jobsReveal.ref}
          className={`max-w-7xl mx-auto py-16 w-full reveal ${jobsReveal.visible ? 'visible' : ''}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <H2>Featured roles</H2>
              <p className="text-sm text-on-surface-variant">
                {filteredJobs.length} {filteredJobs.length === 1 ? 'role' : 'roles'} · Sample listings for demo purposes
              </p>
            </div>
          </div>

          {filteredJobs.length === 0 && (
            <div className="text-center py-16 text-sm text-on-surface-variant">
              No roles match your filters.{' '}
              <button
                className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                onClick={() => { setKeyword(''); setLocation(''); setJobMode('all'); }}
              >
                Clear filters
              </button>
            </div>
          )}

          {filteredJobs.length > 0 && (
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {/* ── Left: animated card stack ── */}
              <div className="w-full lg:w-[52%] shrink-0">
                <RoleStack
                  jobs={filteredJobs}
                  bookmarkedJobs={bookmarkedJobs}
                  onToggleBookmark={toggleBookmark}
                />
              </div>

              {/* ── Right: role list ── */}
              <div className="w-full lg:w-[48%] flex flex-col gap-2.5 max-h-[480px] overflow-y-auto pr-1">
                {filteredJobs.map((job, idx) => {
                  const bookmarked = bookmarkedJobs.includes(job.id);
                  return (
                    <div
                      key={job.id}
                      className="group flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-surface-bright border border-line hover:border-indigo-400/50 hover:shadow-sm transition-all cursor-pointer"
                    >
                      {/* Logo */}
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-serif text-sm font-bold shrink-0 ring-1 ring-black/5"
                        style={{ backgroundColor: job.logoBg, color: job.logoColor }}
                      >
                        {job.logoText}
                      </div>

                      {/* Text */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="text-xs font-semibold text-on-surface-variant truncate">{job.company}</span>
                          {job.verified && (
                            <span className="material-symbols-outlined text-[11px] text-emerald-500 shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-on-surface truncate leading-snug mt-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {job.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono text-[10px] text-on-surface-variant">{job.salaryText}</span>
                          <span className="w-1 h-1 rounded-full bg-line" aria-hidden="true" />
                          <span className="text-[10px] text-on-surface-variant">{MODE_LABEL[job.mode]}</span>
                        </div>
                      </div>

                      {/* Bookmark + index */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={bookmarked ? `Remove ${job.title} from bookmarks` : `Bookmark ${job.title}`}
                          aria-pressed={bookmarked}
                          className={`p-1.5 rounded-full transition-colors ${bookmarked ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant'}`}
                          onClick={() => toggleBookmark(job.id)}
                        >
                          <span className="material-symbols-outlined text-sm" style={bookmarked ? { fontVariationSettings: "'FILL' 1" } : {}}>bookmark</span>
                        </button>
                        <span className="font-mono text-[9px] text-on-surface-variant tabular-nums">{idx + 1}/{filteredJobs.length}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ── Platform value ── */}
        <section
          ref={bentoReveal.ref}
          className={`max-w-7xl mx-auto pb-16 reveal ${bentoReveal.visible ? 'visible' : ''}`}
        >
          <div className="border-t border-line pt-16">
            <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
              <H2>Built to end the recruitment black hole</H2>
              <p className="text-sm text-on-surface-variant leading-relaxed">We rebuilt the hiring experience from the candidate's perspective.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: 'verified_user', title: 'Transparent by default', iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
                  desc: 'Every listing shows its salary band and equity up front, so you can compare roles before you apply.',
                  footer: <div className="flex items-center gap-2 font-mono text-[11px] text-on-surface font-semibold"><span>Salary on every listing</span><span className="material-symbols-outlined text-sm text-emerald-500" aria-hidden="true">check</span></div>,
                },
                {
                  icon: 'timeline', title: 'Live stage tracking', iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
                  desc: 'Follow your application across explicit states: Received, Screening, Technical Deep Dive, and Final Offer.',
                  footer: <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /><span className="h-1 flex-1 bg-emerald-500 rounded" /><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /><span className="h-1 flex-1 bg-line rounded" /><span className="w-2.5 h-2.5 rounded-full bg-line" /></div>,
                },
                {
                  icon: 'forum', title: 'Direct recruiter chat', iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
                  desc: 'Skip ATS keyword parsing. Send questions straight to hiring managers and engineering leads.',
                  footer: <div className="flex items-center gap-2 font-mono text-[11px] text-on-surface font-semibold"><span className="w-2 h-2 rounded-full bg-emerald-500" /><span>Median reply: 1.4 hours</span></div>,
                },
              ].map((card, i) => (
                <div
                  key={card.title}
                  className={`p-6 rounded-2xl bg-surface-bright border border-line space-y-4 reveal ${bentoReveal.visible ? 'visible' : ''} reveal-delay-${i + 1}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">{card.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-on-surface font-normal mb-1.5">{card.title}</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="pt-2">{card.footer}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Reviews ── */}
        <section className="max-w-7xl mx-auto py-20">
          <div className="grid md:grid-cols-[1.4fr_1fr] gap-12 lg:gap-24 items-center">

            <div>
              <div className="flex items-center gap-2 mb-8">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-sm text-on-surface-variant">From the community</span>
              </div>

              <div key={activeReview} className="anim-fade-up relative">
                <span className="absolute -left-5 top-0 font-serif text-4xl text-indigo-500 leading-none" aria-hidden="true">“</span>
                <blockquote className="font-serif text-3xl sm:text-4xl leading-[1.25] text-on-surface min-h-[180px]">
                  {REVIEWS[activeReview].quote}
                </blockquote>
                <p className="mt-8 text-sm text-on-surface-variant">
                  <span className="font-semibold text-on-surface">{REVIEWS[activeReview].name}</span>
                  {' · '}{REVIEWS[activeReview].role}, {REVIEWS[activeReview].company}
                </p>
              </div>
            </div>

            <div className="border-t border-line">
              {REVIEWS.map((r, i) => {
                const isActive = i === activeReview;
                return (
                  <button
                    key={r.name}
                    type="button"
                    onClick={() => setActiveReview(i)}
                    aria-current={isActive}
                    className={`relative w-full flex items-center gap-3 py-4 border-b border-line text-left transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: r.bg, color: r.color }}
                    >
                      {r.initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-on-surface">{r.name}</div>
                      <div className="text-xs text-on-surface-variant">{r.company}</div>
                    </div>
                    {isActive && (
                      <span key={activeReview} onAnimationEnd={nextReview} className="absolute bottom-[-1px] left-0 h-px bg-on-surface anim-progress" />
                    )}
                  </button>
                );
              })}
            </div>

          </div>
        </section>

        {/* ── For employers ── */}
        <section id="employers" className="max-w-7xl mx-auto pb-20">
          <div className="rounded-3xl bg-surface-bright border border-line p-8 sm:p-12 grid md:grid-cols-[1.2fr_1fr] gap-10 items-center">
            <div className="space-y-4">
              <H2>Hiring? Show the whole offer.</H2>
              <p className="text-sm text-on-surface-variant leading-relaxed max-w-md">
                Candidates trust listings that include pay. Post a role with a salary band and talk to people directly.
              </p>
              <Link
                className="inline-block px-6 py-3 rounded-full bg-stone-900 dark:bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                to="/signin"
              >
                Post a role
              </Link>
            </div>
            <ul className="space-y-4">
              {EMPLOYER_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-on-surface">
                  <span className="material-symbols-outlined text-lg text-emerald-500" aria-hidden="true">check_circle</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="max-w-3xl mx-auto pb-20">
          <H2 className="text-center mb-10">Questions, answered</H2>
          <div className="border-t border-line">
            {FAQS.map((item) => (
              <details key={item.q} className="group border-b border-line">
                <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="text-sm sm:text-base font-medium text-on-surface">{item.q}</span>
                  <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-300 group-open:rotate-180" aria-hidden="true">expand_more</span>
                </summary>
                <p className="pb-5 text-sm text-on-surface-variant leading-relaxed max-w-xl">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── CTA banner ── */}
        <section
          ref={bannerReveal.ref}
          className={`max-w-7xl mx-auto pb-20 reveal ${bannerReveal.visible ? 'visible' : ''}`}
        >
          <div className="relative overflow-hidden rounded-3xl bg-stone-900 dark:bg-surface-bright dark:border dark:border-line text-stone-100 p-10 sm:p-14 shadow-2xl">
            <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <h3 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-tight">
                  Let companies pitch{' '}
                  <span className="text-indigo-400 italic">to you</span>{' '}
                  directly
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Create an anonymous talent profile. Share your compensation floor and let hiring teams reach out with real offers.
                </p>
              </div>
              <div className="shrink-0 flex flex-col items-center gap-3">
                <Link
                  className="px-8 py-3.5 rounded-full bg-white text-stone-900 hover:bg-indigo-50 text-sm font-bold transition-colors"
                  to="/signin"
                >
                  Create talent profile
                </Link>
                <span className="text-xs text-stone-500">Free · No credit card needed</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="w-full bg-surface-bright border-t border-line py-12">
        <div className="max-w-7xl mx-auto grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="space-y-4">
            <Logo className="opacity-80" />
            <p className="text-xs text-on-surface-variant max-w-[18rem] leading-relaxed">
              A portfolio project exploring a more transparent job search. Built with React, Vite, Tailwind CSS, Spring Boot and PostgreSQL.
            </p>
            <a
              href="https://github.com/Shubhp07"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-block text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>
            </a>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <div className="text-xs font-semibold text-on-surface mb-4">{col.title}</div>
              <ul className="space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <NavLink href={href} className="text-xs text-on-surface-variant hover:text-on-surface transition-colors">{label}</NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-line">
          <span className="text-xs text-on-surface-variant">© 2026 JobHub</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;