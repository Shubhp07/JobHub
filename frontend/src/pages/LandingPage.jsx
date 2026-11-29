import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

/* ─── Data ─────────────────────────────────────────────────────────────── */
const INITIAL_JOBS = [
  {
    id: 1, company: 'Linear', logoText: 'L', logoBg: '#0F172A', logoColor: '#fff',
    verified: true, location: 'Remote (US / EU)', timeAgo: '2h ago',
    title: 'Senior Product Designer, Design Systems',
    salaryText: '$175k – $220k', equityText: '0.25% eq',
    equityStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Own component library & tokens for hundreds of thousands of engineering teams. Partner directly with founders.',
    tags: [{ name: 'Figma', type: 'tech' }, { name: 'Design Systems', type: 'tech' }, { name: 'React', type: 'tech' }, { name: '4-day opt', type: 'badge' }],
    footerMeta: { type: 'recruiter', text: 'Elena (Lead) • <1h reply' },
    actionType: 'chat_quick', colSpan: false,
  },
  {
    id: 2, company: 'Supabase', logoText: 'S', logoBg: '#005338', logoColor: '#fff',
    verified: true, location: 'Worldwide Remote', timeAgo: 'Today',
    title: 'Staff Frontend Engineer (Studio)',
    salaryText: '$190k – $240k', equityText: 'Competitive eq',
    equityStyle: 'bg-stone-100 text-stone-700 border-transparent',
    description: 'Lead user experience for Supabase Studio dashboard. Build resilient real-time table editors and visualizers.',
    tags: [{ name: 'Next.js 15', type: 'tech' }, { name: 'TypeScript', type: 'tech' }, { name: 'Tailwind CSS', type: 'tech' }, { name: 'Postgres', type: 'tech' }],
    footerMeta: { type: 'badge', text: '1-Click Apply' },
    actionType: 'chat_apply_now', colSpan: false,
  },
  {
    id: 3, company: 'Raycast', logoText: 'R', logoBg: '#FEE2E2', logoColor: '#991B1B',
    verified: true, location: 'London, UK (Hybrid)', timeAgo: '1d ago',
    title: 'Founding PM, Developer Platform',
    salaryText: '£115k – £145k', equityText: '0.6% eq',
    equityStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Define the roadmap for Raycast Extensions API and ecosystem of 10,000+ indie developers.',
    tags: [{ name: 'DevTools', type: 'tech' }, { name: 'Node.js', type: 'tech' }, { name: 'Strategy', type: 'tech' }],
    footerMeta: { type: 'icon', icon: 'group', text: 'Reports to CEO' },
    actionType: 'quick_apply_only', colSpan: false,
  },
  {
    id: 4, company: 'Anthropic', logoText: 'A', logoBg: '#FEF3C7', logoColor: '#78350F',
    verified: true, location: 'San Francisco (Hybrid)', timeAgo: '2d ago',
    title: 'Lead AI/ML Research Engineer',
    salaryText: '$260k – $360k', equityText: 'Tier-1 eq',
    equityStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Build high-throughput distributed GPU clusters powering Claude 3.5 Sonnet. Optimize tensor parallelism.',
    tags: [{ name: 'PyTorch', type: 'tech' }, { name: 'CUDA', type: 'tech' }, { name: 'Distributed', type: 'tech' }],
    footerMeta: { type: 'dot', dotColor: 'bg-emerald-500', text: 'Visa O-1/H-1B' },
    actionType: 'apply_directly', colSpan: false,
  },
  {
    id: 5, company: 'Vercel', logoText: '▲', logoBg: '#0F172A', logoColor: '#fff',
    verified: true, location: 'Remote (Worldwide)', timeAgo: '3d ago',
    title: 'Senior Brand & Motion Designer (Next.js Conf)',
    salaryText: '$160k – $195k', equityText: 'Standard eq',
    equityStyle: 'bg-stone-100 text-stone-700 border-transparent',
    description: 'Craft high-impact 3D graphics, keynote launch animations, interactive promotional sites, and motion identities for Next.js.',
    tags: [{ name: '3D / WebGL', type: 'tech' }, { name: 'Motion Graphics', type: 'tech' }, { name: 'After Effects', type: 'tech' }, { name: 'Figma', type: 'tech' }],
    footerMeta: { type: 'text_only', text: 'Portfolio required • 48h review' },
    actionType: 'quick_apply_only', colSpan: true,
  },
];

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
    } else {
      setStarted(true);
    }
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

/* ─── Component ─────────────────────────────────────────────────────────── */
const LandingPage = () => {
  const [keyword, setKeyword] = useState('Senior Product Designer');
  const [location, setLocation] = useState('Worldwide Remote');
  const [jobMode, setJobMode] = useState('fulltime');
  const [sortBy, setSortBy] = useState('Highest compensation');
  const [viewMode, setViewMode] = useState('grid');
  const [bookmarkedJobs, setBookmarkedJobs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState(null);
  const [heroLoaded, setHeroLoaded] = useState(false);

  // animated counters
  const roles   = useCountUp(148, 1600, false);
  const teams   = useCountUp(42,  1200, false);
  const placed  = useCountUp(2300, 2000, false);

  // section reveals
  const jobsReveal  = useScrollReveal();
  const bentoReveal = useScrollReveal();
  const bannerReveal = useScrollReveal();

  useEffect(() => {
    const t = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const toggleBookmark = (id) => {
    setBookmarkedJobs((prev) =>
      prev.includes(id) ? prev.filter((j) => j !== id) : [...prev, id]
    );
    showToast(bookmarkedJobs.includes(id) ? 'Removed from bookmarks' : 'Saved to bookmarks!');
  };

  const filteredJobs = useMemo(() => {
    if (!keyword.trim()) return INITIAL_JOBS;
    const q = keyword.toLowerCase();
    return INITIAL_JOBS.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((t) => t.name.toLowerCase().includes(q)) ||
        job.description.toLowerCase().includes(q)
    );
  }, [keyword]);

  /* ─── Inline global styles for animations ─────────────────────────────── */
  const globalStyles = `
    @keyframes fadeUp   { from { opacity:0; transform:translateY(28px);  } to { opacity:1; transform:translateY(0); } }
    @keyframes fadeIn   { from { opacity:0; }                               to { opacity:1; } }
    @keyframes scaleIn  { from { opacity:0; transform:scale(0.95); }        to { opacity:1; transform:scale(1); } }
    @keyframes slideLeft{ from { opacity:0; transform:translateX(-24px); } to { opacity:1; transform:translateX(0); } }
    @keyframes shimmer  { 0%,100%{ background-position:0% 50%; } 50%{ background-position:100% 50%; } }
    @keyframes float    { 0%,100%{ transform:translateY(0px);  } 50%{ transform:translateY(-8px); } }
    @keyframes pulse-ring{ 0%{ box-shadow:0 0 0 0 rgba(99,102,241,.4); } 70%{ box-shadow:0 0 0 10px rgba(99,102,241,0); } 100%{ box-shadow:0 0 0 0 rgba(99,102,241,0); } }
    @keyframes marquee  { 0%{ transform:translateX(0); } 100%{ transform:translateX(-50%); } }
    @keyframes ticker   { 0%{ transform:translateY(0); opacity:1; } 50%{ transform:translateY(-100%); opacity:0; } 51%{ transform:translateY(100%); opacity:0; } 100%{ transform:translateY(0); opacity:1; } }

    .anim-fade-up   { animation: fadeUp  0.65s cubic-bezier(.22,1,.36,1) both; }
    .anim-fade-in   { animation: fadeIn  0.5s ease both; }
    .anim-scale-in  { animation: scaleIn 0.55s cubic-bezier(.22,1,.36,1) both; }
    .anim-slide-left{ animation: slideLeft 0.6s cubic-bezier(.22,1,.36,1) both; }
    .anim-float     { animation: float 4s ease-in-out infinite; }
    .anim-pulse-ring{ animation: pulse-ring 2.5s cubic-bezier(.455,.03,.515,.955) infinite; }
    .marquee-track  { display:flex; width:max-content; animation:marquee 36s linear infinite; }
    .marquee-track:hover { animation-play-state:paused; }

    .gradient-text {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #2563eb 100%);
      background-size: 200% 200%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: shimmer 4s ease infinite;
    }
    .hero-glow {
      background: radial-gradient(ellipse 60% 40% at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%);
    }
    .card-hover {
      transition: transform 0.2s cubic-bezier(.22,1,.36,1), box-shadow 0.2s ease;
    }
    .card-hover:hover {
      transform: translateY(-3px);
      box-shadow: 0 20px 40px -12px rgba(0,0,0,0.12);
    }
    .glass {
      background: rgba(255,255,255,0.85);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .stat-gradient {
      background: linear-gradient(135deg, #f8fafc 0%, #fff 100%);
    }
    .reveal { opacity:0; transform:translateY(32px); transition: opacity 0.7s cubic-bezier(.22,1,.36,1), transform 0.7s cubic-bezier(.22,1,.36,1); }
    .reveal.visible { opacity:1; transform:translateY(0); }
    .reveal-delay-1 { transition-delay: 0.1s; }
    .reveal-delay-2 { transition-delay: 0.2s; }
    .reveal-delay-3 { transition-delay: 0.3s; }
    .reveal-delay-4 { transition-delay: 0.4s; }
  `;

  return (
    <div className="bg-[#FAF8F5] font-sans text-stone-900 antialiased selection:bg-indigo-100 min-h-screen overflow-x-hidden">
      <style>{globalStyles}</style>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[100] bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-sm border border-stone-700 anim-scale-in">
          <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-stone-200/50">
        <div className="h-16 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link className="flex items-center gap-3" to="/">
              <img alt="JobHub Logo" className="h-8 sm:h-9 w-auto object-contain" src="/jobhub-logo.png" />
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link className="hidden sm:inline-block px-4 py-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors" to="/login">
              Log in
            </Link>
            <Link className="px-4 py-2 text-sm font-semibold bg-stone-900 text-white rounded-full hover:bg-indigo-700 transition-all shadow-sm hover:shadow-indigo-200 hover:shadow-md" to="/signin">
              Sign up free
            </Link>
            <Link to="/login" className="flex items-center rounded-full p-0.5 ring-2 ring-stone-200 hover:ring-indigo-400 transition-all">
              <img alt="Profile" className="w-8 h-8 rounded-full object-cover" src="https://lh3.googleusercontent.com/aida/ALJJyrAUPyAyZAGTvsw5t_R8PwBqxp3t1v53AYcqKvhyMs1k92FfkAJ-9TYhrFKgdlTkX63cM6BfhrQtrHMtf9eSTlX2y3M6CoWsSooegAVmH_bnUn7jSFBlyLp0Y1VPrdp-Do0EMY5lLSjC082kEuzDinHl6uFI-IyRrhA1sp2DlxeQ4xK0XhNbqJePRdPjAyahFiVSwQWd4qmfLv2tZFf35nCzEt7xzn24jWXEQ6v9TYPKCA" />
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full pt-16 min-h-screen">
        {/* ── HERO ── */}
        <section className="relative max-w-7xl mx-auto px-6 lg:px-12 pt-16 pb-12 w-full">
          {/* Ambient glow behind headline */}
          <div className="hero-glow absolute inset-x-0 top-0 h-72 pointer-events-none" />

          <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 relative z-10">
      

            {/* Headline */}
            <h1
              className={`font-serif text-5xl sm:text-6xl lg:text-7xl font-normal text-stone-900 tracking-tight leading-[1.06] text-balance mb-5 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.1s' }}
            >
              Every dream role,{' '}
              <span className="gradient-text italic font-light">discovered</span>
              {' '}with clarity.
            </h1>

            {/* Sub */}
            <p
              className={`font-sans text-stone-600 text-lg sm:text-xl leading-relaxed text-balance max-w-2xl font-normal mb-8 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.22s' }}
            >
              A calm, verified career platform for engineers, designers, and leaders.
              Verified salaries, direct hiring partner chat, and{' '}
              <span className="font-semibold text-stone-900">zero ghosting.</span>
            </p>

            {/* CTAs */}
            <div
              className={`flex flex-wrap items-center justify-center gap-3 ${heroLoaded ? 'anim-fade-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.34s' }}
            >
              <a
                className="group px-7 py-3 rounded-full bg-stone-900 text-stone-50 font-semibold text-sm hover:bg-indigo-700 transition-all shadow-sm hover:shadow-indigo-200 hover:shadow-lg active:scale-[0.97] flex items-center gap-2"
                href="#roles-section"
              >
                Explore 148 verified roles
                <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </a>
              <Link
                className="px-6 py-3 rounded-full border-2 border-stone-200 text-stone-700 font-semibold text-sm hover:border-stone-900 hover:text-stone-900 transition-all"
                to="/signin"
              >
                Post a role
              </Link>
            </div>
          </div>

          {/* ── Hero Image ── */}
          <div
            className={`relative w-full max-w-6xl mx-auto ${heroLoaded ? 'anim-scale-in' : 'opacity-0'}`}
            style={{ animationDelay: '0.45s' }}
          >
            {/* Cinematic stage */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-stone-200/80 h-[360px] sm:h-[420px] lg:h-[460px] group">
              <img
                alt="Warm cinematic sunrise"
                className="w-full h-full object-cover object-center filter saturate-[1.08] brightness-[0.96] transition-transform duration-1000 group-hover:scale-[1.02]"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC2yU1kz4FibSfGO1eWp7Rfc_Sd65Gr5cVrUqsk4m-84RHlwCXlr0Y9tw-dd3MRc6CCgsb-O7z3UGUROyFRtDYOayvxyMhtEnjyzUIHYBg6VRgvl3vcluG7GsAg7EUVWjPSmLAEmjw-PrlMDb3UaJV35JKl9KSiOUP91FzuBQzex3ynCkX5T5TWQLoisMJLnyj6JpmXWkDVJftfTpWGMeoiXPpPu9qdq58TFG-Bakfe"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/10 to-transparent" />

              {/* Floating status pill */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none anim-float">
                <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-stone-950/80 backdrop-blur-md border border-white/15 text-stone-100 text-xs sm:text-sm shadow-2xl">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
                  <span className="font-medium text-stone-200">42 hiring leads active right now.</span>
                  <span className="text-stone-400 hidden sm:inline">Avg response: 34 mins</span>
                </div>
              </div>

              {/* Floating stat cards */}
              <div className="absolute top-6 left-6 glass border border-white/20 rounded-2xl px-4 py-2.5 shadow-xl anim-float hidden sm:block" style={{ animationDelay: '0.5s' }}>
                <div className="text-white text-xs font-medium opacity-80">Avg. Senior salary</div>
                <div className="text-white text-lg font-serif font-normal">$184k / yr</div>
              </div>

              <div className="absolute top-6 right-6 glass border border-white/20 rounded-2xl px-4 py-2.5 shadow-xl anim-float hidden sm:block" style={{ animationDelay: '1s' }}>
                <div className="text-white text-xs font-medium opacity-80">Response time</div>
                <div className="text-white text-lg font-serif font-normal">1.4 hrs avg</div>
              </div>

              <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-stone-950/85 to-transparent pointer-events-none" />
            </div>

            {/* ── Search Dock ── */}
            <div className="relative -mt-14 max-w-4xl mx-auto px-4 z-20">
              <form
                className="glass rounded-2xl sm:rounded-full shadow-2xl border border-stone-200/80 p-2 sm:p-2.5 flex flex-col sm:flex-row items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById('roles-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="w-full sm:flex-1 flex items-center gap-3 px-4 py-2.5 rounded-full hover:bg-stone-50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-xl">search</span>
                  <input
                    className="w-full !bg-transparent text-sm !text-stone-900 placeholder:text-stone-400 focus:outline-none font-medium !border-none !ring-0"
                    placeholder="Role, keyword, or tech stack..."
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>
                <div className="hidden sm:block h-6 w-px bg-stone-200" />
                <div className="w-full sm:flex-1 flex items-center gap-3 px-4 py-2.5 rounded-full hover:bg-stone-50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-xl">location_on</span>
                  <input
                    className="w-full !bg-transparent text-sm !text-stone-900 placeholder:text-stone-400 focus:outline-none font-medium !border-none !ring-0"
                    placeholder="Location or Remote..."
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="hidden sm:block h-6 w-px bg-stone-200" />
                <div className="w-full sm:w-auto flex items-center gap-2 px-3 py-2 rounded-full hover:bg-stone-50 transition-colors">
                  <span className="material-symbols-outlined text-indigo-400 text-lg">work_outline</span>
                  <select
                    className="!bg-transparent text-sm !text-stone-700 font-medium cursor-pointer focus:outline-none !border-none !ring-0"
                    value={jobMode}
                    onChange={(e) => setJobMode(e.target.value)}
                  >
                    <option value="all">All Modes</option>
                    <option value="fulltime">Full-time</option>
                    <option value="contract">Contract</option>
                    <option value="lead">Fractional / Lead</option>
                  </select>
                </div>
                <button
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-200 transition-all active:scale-[0.97] shrink-0"
                  type="submit"
                >
                  <span>Search Roles</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </form>

              {/* Quick chips */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 px-2">
                <span className="text-[11px] uppercase text-stone-400 font-semibold tracking-wider">Trending:</span>
                {['Design Systems', 'Staff Engineer', 'AI / LLM Systems', 'Rust', 'Founding Designer', 'Distributed Systems'].map((chip) => (
                  <button
                    key={chip}
                    className="px-3 py-1 rounded-full bg-white border border-stone-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 text-xs text-stone-600 font-medium transition-all shadow-sm"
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

          {/* ── Animated Stats Bar ── */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { ref: roles.ref, count: roles.count, suffix: '+', label: 'Verified Roles' },
              { ref: teams.ref, count: teams.count, suffix: '', label: 'Active Hiring Leads' },
              { ref: placed.ref, count: placed.count, suffix: '+', label: 'Candidates Placed' },
            ].map((stat, i) => (
              <div
                key={i}
                ref={stat.ref}
                className="stat-gradient rounded-2xl border border-stone-200/80 p-5 text-center shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="font-serif text-3xl sm:text-4xl font-normal text-stone-900 mb-1 tabular-nums">
                  {stat.count.toLocaleString()}{stat.suffix}
                </div>
                <div className="text-xs text-stone-500 font-medium tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Brand Marquee ── */}
        <section className="py-14 border-y border-stone-200/60 bg-white/50">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-800 tracking-tight">
              World-class teams hire here
            </h2>
          </div>

          <div className="relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-r from-white/80 to-transparent pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-24 z-10 bg-gradient-to-l from-white/80 to-transparent pointer-events-none" />

            <div className="marquee-track">
              {[0, 1].map((pass) => (
                <div key={pass} className="flex items-center gap-12 px-6">
                  {[
                    { name: 'Linear', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 100 100"><path d="M1.21 68.32L31.68 98.79a5.95 5.95 0 008.41 0L98.79 40.09a5.95 5.95 0 000-8.41L68.32 1.21a5.95 5.95 0 00-8.41 0L1.21 59.91a5.95 5.95 0 000 8.41zm14.18-4.2L64.12 15.39l20.49 20.49L35.88 84.61 15.39 64.12z"/></svg> },
                    { name: 'Vercel', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 1155 1000"><path d="m577.3 0 577.4 1000H0z"/></svg> },
                    { name: 'Figma', icon: <svg className="w-3.5 h-5" viewBox="0 0 38 57"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE"/><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF"/></svg> },
                    { name: 'Stripe', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 40 40"><path d="M19.7 15.5c0-1.8 1.4-2.5 3.7-2.5 3.3 0 7.5 1 10.8 2.8V4.7C30.6 3.6 26.8 3 23.1 3 13 3 6.9 8.4 6.9 16.2c0 12.2 16.8 10.2 16.8 15.5 0 2.1-1.8 2.8-4.3 2.8-3.8 0-8.7-1.6-12.6-3.8v11.3c4.5 1.9 8.9 2.8 12.9 2.8 10.4 0 17-5.2 17-13.2-.1-13.1-17-11-17-16.1z"/></svg> },
                    { name: 'Supabase', icon: <svg className="w-4 h-4 text-emerald-500 fill-current" viewBox="0 0 109 113"><path d="M63.7 110.3c-2.3 3.1-7.4 1.5-7.4-2.4V68.4H9.9c-4 0-6.1-4.8-3.3-7.7L60.5 2.6c2.4-2.5 6.6-.9 6.6 2.6v39.5h46.9c4 0 6.1 4.8 3.3 7.7l-53.6 57.9z"/></svg> },
                    { name: 'Raycast', icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#C0392B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
                    { name: 'Notion', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 100 100"><path d="M6.1 7.3C9.1 9.8 10.4 9.6 16 9.2l51.1-3c1 0 .2-1-.1-1.1L57.5 1.6C55.4.5 52.6.6 49.9.8L2.3 4.4C.4 4.6-.2 5.7.1 6.6l6 .7zM9 15.6v54.5c0 2.9 1.5 4 4.8 3.8L72 70.1c3.3-.2 3.7-2.3 3.7-4.8V11.1c0-2.4-1-3.7-3.2-3.5l-60.3 3.5c-2.4.2-3.2 1.5-3.2 4.5zm57.3 2.6c.4 1.7 0 3.4-1.7 3.6l-2.8.5v41.6c-2.4 1.3-4.6 2-6.5 2-3 0-3.8-1-6.1-3.8L29.4 33.8v30.3l6.1 1.4s0 3.4-4.8 3.4L17 69.8c-.4-1 0-3.4 1.4-3.8l3.6-1V25.5L17 25.1c-.4-1.7.5-4.1 2.9-4.3L33 19.8l20 32.4v-28l-5.1-.5c-.4-2 1-3.6 2.7-3.8l14.7-.9v.4z"/></svg> },
                    { name: 'GitHub', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg> },
                    { name: 'Tailwind', icon: <svg className="w-5 h-3" viewBox="0 0 54 33" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M27 0C19.8 0 15.3 3.6 13.5 10.8c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C30.744 12.672 33.808 15.84 40.5 15.84c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653C37.256 3.168 34.192 0 27 0zM13.5 15.84C6.3 15.84 1.8 19.44 0 26.64c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C16.744 28.512 19.808 31.68 26.5 31.68c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653-2.147-2.174-5.211-5.342-11.903-5.437z" fill="#06B6D4"/></svg> },
                    { name: 'Prisma', icon: <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.546 18.244 14.584.472a2.747 2.747 0 0 0-2.526-1.473 2.773 2.773 0 0 0-2.456 1.57L.436 18.323a2.75 2.75 0 0 0 .218 2.806A2.773 2.773 0 0 0 2.98 22.5h18.04a2.773 2.773 0 0 0 2.327-1.371 2.748 2.748 0 0 0 .199-2.885zm-11.3 2.09L4.09 17.907l8.154-15.407 7.418 15.9-7.416 2.933z"/></svg> },
                  ].map((brand) => (
                    <div key={brand.name} className="flex items-center gap-2.5 text-stone-400 hover:text-stone-800 transition-colors cursor-pointer shrink-0 group">
                      {brand.icon}
                      <span className="font-semibold text-sm tracking-tight">{brand.name}</span>
                    </div>
                  ))}
                  <div className="w-12 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Jobs Section ── */}
        <section
          id="roles-section"
          ref={jobsReveal.ref}
          className={`max-w-7xl mx-auto px-6 lg:px-12 py-16 w-full reveal ${jobsReveal.visible ? 'visible' : ''}`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 font-normal tracking-tight">
                  148 Verified Roles
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-stone-200 text-stone-700 text-xs font-medium shadow-sm">
                <span className="material-symbols-outlined text-sm text-stone-400">swap_vert</span>
                <select
                  className="!bg-transparent font-medium cursor-pointer focus:outline-none !border-none !ring-0 text-stone-700"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option>Highest compensation</option>
                  <option>Most relevant</option>
                  <option>Recently posted</option>
                </select>
              </div>
              <div className="hidden sm:flex items-center p-1 rounded-full bg-stone-100 border border-stone-200">
                {['grid', 'list'].map((mode) => (
                  <button
                    key={mode}
                    className={`p-1.5 rounded-full transition-all ${viewMode === mode ? 'bg-white shadow-sm text-indigo-600' : 'text-stone-400 hover:text-stone-700'}`}
                    type="button"
                    onClick={() => setViewMode(mode)}
                  >
                    <span className="material-symbols-outlined text-base">{mode === 'grid' ? 'grid_view' : 'view_agenda'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cards */}
          <div className={`grid gap-5 w-full ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            {filteredJobs.map((job, idx) => {
              const isBookmarked = bookmarkedJobs.includes(job.id);
              const shouldSpan = viewMode === 'grid' && job.colSpan;
              return (
                <article
                  key={job.id}
                  className={`group relative bg-white rounded-2xl border border-stone-200/80 card-hover flex flex-col overflow-hidden reveal ${jobsReveal.visible ? 'visible' : ''} reveal-delay-${Math.min(idx + 1, 4)} ${shouldSpan ? 'md:col-span-2' : ''}`}
                >
                  {/* Top accent */}
                  <div className="h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${job.logoBg}, ${job.logoBg}99)` }} />

                  <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center font-serif text-xl font-bold shrink-0 shadow-sm transition-transform group-hover:scale-105"
                          style={{ backgroundColor: job.logoBg, color: job.logoColor }}
                        >
                          {job.logoText}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-sans text-sm font-bold text-stone-900">{job.company}</span>
                            {job.verified && (
                              <span className="material-symbols-outlined text-sm text-emerald-500" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                            )}
                            <span className="text-stone-200 text-xs">•</span>
                            <span className="text-[11px] text-stone-400 font-medium">{job.timeAgo}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[11px] text-stone-400">
                              {job.location.includes('Hybrid') ? 'apartment' : 'public'}
                            </span>
                            <span className="text-[11px] text-stone-400">{job.location}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        className={`p-2 rounded-full transition-all shrink-0 ${isBookmarked ? 'bg-indigo-50 text-indigo-600 anim-pulse-ring' : 'text-stone-300 hover:text-stone-600 hover:bg-stone-100'}`}
                        onClick={() => toggleBookmark(job.id)}
                      >
                        <span className="material-symbols-outlined text-lg" style={isBookmarked ? { fontVariationSettings: "'FILL' 1" } : {}}>bookmark</span>
                      </button>
                    </div>

                    {/* Title */}
                    <h3 className="font-serif text-lg sm:text-xl font-normal text-stone-900 tracking-tight leading-snug group-hover:text-indigo-700 transition-colors duration-200">
                      {job.title}
                    </h3>

                    {/* Salary */}
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-serif text-2xl font-normal text-stone-900">{job.salaryText}</span>
                      <span className={`font-mono text-[10px] px-2.5 py-1 rounded-full font-semibold border ${job.equityStyle}`}>{job.equityText}</span>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed">{job.description}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {job.tags.map((tag) => (
                        <span key={tag.name} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${tag.type === 'badge' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100' : 'bg-stone-100 text-stone-600 font-mono hover:bg-stone-200'}`}>
                          {tag.name}
                        </span>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] text-stone-500 min-w-0">
                        {job.footerMeta.type === 'recruiter' && (
                          <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"/><span className="truncate">{job.footerMeta.text}</span></>
                        )}
                        {job.footerMeta.type === 'badge' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold border border-emerald-200">{job.footerMeta.text}</span>
                        )}
                        {job.footerMeta.type === 'icon' && (
                          <div className="flex items-center gap-1"><span className="material-symbols-outlined text-xs text-stone-400">{job.footerMeta.icon}</span><span>{job.footerMeta.text}</span></div>
                        )}
                        {job.footerMeta.type === 'dot' && (
                          <div className="flex items-center gap-1"><span className={`w-1.5 h-1.5 rounded-full ${job.footerMeta.dotColor}`}/><span>{job.footerMeta.text}</span></div>
                        )}
                        {job.footerMeta.type === 'text_only' && <span>{job.footerMeta.text}</span>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {job.actionType === 'chat_quick' && (
                          <>
                            <button className="px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 transition-colors" onClick={() => showToast(`Chat opened with ${job.company}`)}>Chat</button>
                            <button className="px-4 py-1.5 rounded-full text-white text-xs font-semibold bg-stone-900 hover:bg-indigo-700 transition-colors shadow-sm" onClick={() => showToast(`Quick Apply sent to ${job.company}!`)}>Quick Apply</button>
                          </>
                        )}
                        {job.actionType === 'chat_apply_now' && (
                          <>
                            <button className="px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200 transition-colors" onClick={() => showToast(`Chat requested with ${job.company}`)}>Chat</button>
                            <button className="px-4 py-1.5 rounded-full text-white text-xs font-semibold bg-stone-900 hover:bg-indigo-700 transition-colors shadow-sm" onClick={() => showToast(`Application submitted to ${job.company}!`)}>Apply Now</button>
                          </>
                        )}
                        {job.actionType === 'quick_apply_only' && (
                          <button className="px-4 py-1.5 rounded-full text-white text-xs font-semibold bg-stone-900 hover:bg-indigo-700 transition-colors shadow-sm" onClick={() => showToast(`Quick Apply sent to ${job.company}!`)}>Quick Apply</button>
                        )}
                        {job.actionType === 'apply_directly' && (
                          <button className="px-4 py-1.5 rounded-full text-white text-xs font-semibold bg-stone-900 hover:bg-indigo-700 transition-colors shadow-sm" onClick={() => showToast(`Application portal opened for ${job.company}!`)}>Apply Directly</button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="pt-8 flex items-center justify-between">
            <span className="text-xs text-stone-400">Showing 1 to 5 of 148 positions</span>
            <div className="flex items-center gap-2">
              <button disabled={currentPage === 1} className="px-3.5 py-2 rounded-full bg-stone-100 text-stone-400 text-xs font-medium cursor-not-allowed" type="button">Previous</button>
              {[1, 2, 3].map((page) => (
                <button
                  key={page}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium transition-all ${currentPage === page ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200'}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button className="px-3.5 py-2 rounded-full bg-white hover:bg-stone-100 text-stone-700 text-xs font-medium border border-stone-200 transition-colors" onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}>Next</button>
            </div>
          </div>
        </section>

        {/* ── Platform Value Bento ── */}
        <section
          ref={bentoReveal.ref}
          className={`max-w-7xl mx-auto px-6 lg:px-12 pb-16 reveal ${bentoReveal.visible ? 'visible' : ''}`}
        >
          <div className="border-t border-stone-200/70 pt-16">
            <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-widest font-semibold text-indigo-500">The JobHub Standard</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-stone-900">
                Built to end the recruitment black hole
              </h2>
              <p className="text-sm text-stone-500 leading-relaxed">We rebuilt the hiring experience from the candidate's perspective.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: 'verified_user', title: 'Transparent by Default', iconBg: 'bg-indigo-50 text-indigo-600',
                  desc: 'Every listing enforces legally binding salary bands and equity stakes. Companies that ghost applicants are permanently delisted.',
                  footer: <div className="flex items-center gap-2 font-mono text-[11px] text-stone-900 font-semibold"><span>100% Salary Verified</span><span className="material-symbols-outlined text-sm text-emerald-500">check</span></div>,
                },
                {
                  icon: 'timeline', title: 'Live Stage Tracking', iconBg: 'bg-emerald-50 text-emerald-600',
                  desc: 'Follow your application across explicit states: Received, Screening, Technical Deep Dive, and Final Offer. Zero ambiguity.',
                  footer: <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"/><span className="h-1 flex-1 bg-emerald-500 rounded"/><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"/><span className="h-1 flex-1 bg-stone-200 rounded"/><span className="w-2.5 h-2.5 rounded-full bg-stone-200"/></div>,
                },
                {
                  icon: 'forum', title: 'Direct Recruiter Chat', iconBg: 'bg-amber-50 text-amber-600',
                  desc: 'Cut through ATS keyword parsing. Send questions directly to verified hiring managers and engineering leads.',
                  footer: <div className="flex items-center gap-2 font-mono text-[11px] text-stone-900 font-semibold"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/><span>Median reply: 1.4 hours</span></div>,
                },
              ].map((card, i) => (
                <div
                  key={card.title}
                  className={`p-6 rounded-2xl bg-white border border-stone-200/80 space-y-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 reveal ${bentoReveal.visible ? 'visible' : ''} reveal-delay-${i + 1}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-2xl">{card.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-stone-900 font-normal mb-1.5">{card.title}</h3>
                    <p className="text-sm text-stone-500 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="pt-2">{card.footer}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Banner ── */}
        <section
          ref={bannerReveal.ref}
          className={`max-w-7xl mx-auto px-6 lg:px-12 pb-20 reveal ${bannerReveal.visible ? 'visible' : ''}`}
        >
          <div className="relative overflow-hidden rounded-3xl bg-stone-900 text-stone-100 p-10 sm:p-14 shadow-2xl">
            {/* Background gradient orbs */}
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
                  Create an anonymous talent profile. Share your compensation floor and let verified engineering directors reach out with real offers.
                </p>
              </div>
              <div className="shrink-0 flex flex-col items-center gap-3">
                <Link
                  className="px-8 py-3.5 rounded-full bg-white text-stone-900 hover:bg-indigo-50 text-sm font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                  to="/signin"
                >
                  Create Talent Profile
                </Link>
                <span className="text-xs text-stone-500">Free · No credit card needed</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="w-full bg-white border-t border-stone-200/70 py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <img src="/jobhub-logo.png" alt="JobHub" className="h-7 w-auto opacity-70" />
            <div className="flex flex-wrap items-center gap-5 text-xs text-stone-400 font-medium">
              {['About', 'Careers', 'Terms', 'Privacy', 'API', 'Status'].map((link) => (
                <a key={link} className="hover:text-stone-700 transition-colors" href="#">{link}</a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            
            <span className="text-xs text-stone-400">© 2026 JobHub Inc.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
