import React, { useEffect, useState } from 'react';
import { Page } from '../App';
import { pricingPlans, privacyCheckupPrice } from '../siteContent';
import { POLICY_CONTACT, POLICY_PAGES, PolicyPage } from './PolicyPages';
import { RazorpayCheckout } from './RazorpayCheckout';

interface ContentPageProps {
  route: Page;
  onNavigate: (page: Page) => void;
}

type PricingRegion = 'loading' | 'india' | 'international' | 'unavailable';

interface RegionalContentPageProps extends ContentPageProps {
  pricingRegion: PricingRegion;
}

interface PageMeta {
  title: string;
  description: string;
}

const articlePath = '/blog/10-security-holes-in-ai-generated-websites';

const isGeoResponse = (value: unknown): value is { countryCode: string } =>
  typeof value === 'object' &&
  value !== null &&
  'countryCode' in value &&
  typeof value.countryCode === 'string';

const usePricingRegion = (): PricingRegion => {
  const [pricingRegion, setPricingRegion] = useState<PricingRegion>('loading');

  useEffect(() => {
    const controller = new AbortController();
    const detectCountry = async () => {
      try {
        const response = await fetch('/api/geo', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Country lookup failed with status ${response.status}.`);
        }

        const result: unknown = await response.json();
        if (!isGeoResponse(result) || !/^[A-Z]{2}$/.test(result.countryCode)) {
          throw new Error('Country lookup returned an invalid country code.');
        }

        setPricingRegion(result.countryCode === 'IN' ? 'india' : 'international');
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Could not determine visitor country for pricing:', error);
        setPricingRegion('unavailable');
      }
    };

    void detectCountry();
    return () => controller.abort();
  }, []);

  return pricingRegion;
};

const getRegionalPrice = (indiaPrice: string, internationalPrice: string, region: PricingRegion) => {
  if (region === 'india') return indiaPrice;
  if (region === 'international') return internationalPrice;
  return region === 'loading' ? 'Detecting your location...' : 'Contact us to confirm pricing';
};

const metadata: Record<string, PageMeta> = {
  '/': { title: 'Website Security Audits & Hardening | Meridin & Co.', description: 'Practical website security audits and hardening for startups, freelancers and AI-built websites.' },
  '/services': { title: 'Website Security Services | Meridin & Co.', description: 'Explore website security audits, audit and fix engagements, monthly care and personal privacy checkups.' },
  '/pricing': { title: 'Security Audit Pricing | Meridin & Co.', description: 'Starting prices for website security scans, audits, fixes, monthly care and privacy checkups.' },
  '/process': { title: 'Our Security Audit Process | Meridin & Co.', description: 'Understand the scoping, written authorization, testing, reporting, fixes and retesting process.' },
  '/work': { title: 'Work & Sample Findings | Meridin & Co.', description: 'Review a sample security finding and see where approved, anonymized case studies will be shared.' },
  '/about': { title: 'About Meridin & Co. | Meridin & Co.', description: 'Learn about Meridin & Co. and the practical values behind its website security services.' },
  '/blog': { title: 'Security Notes & Guides | Meridin & Co.', description: 'Practical website security guidance for small teams, freelancers and AI-built websites.' },
  [articlePath]: { title: '10 Security Holes in AI-Generated Websites | Meridin & Co.', description: 'A practical checklist of common security gaps to review before and after publishing an AI-built website.' },
  '/faq': { title: 'Frequently Asked Questions | Meridin & Co.', description: 'Answers to common questions about website security audits, scope, timelines, payment and privacy.' },
  '/contact': { title: 'Book a Free Security Scoping Call | Meridin & Co.', description: 'Book a free 15-minute call or send Meridin & Co. a website security enquiry.' },
  ...Object.fromEntries(POLICY_PAGES.map((page) => [page.route, { title: page.metaTitle, description: page.metaDescription }])),
  '/scope-authorization': { title: 'Scope & Authorization | Meridin & Co.', description: 'Scope and written authorization information for Meridin & Co. security testing engagements.' },
  '/responsible-disclosure': { title: 'Responsible Disclosure | Meridin & Co.', description: 'How to responsibly report a security issue affecting Meridin & Co.' },
};

export const getPageMetadata = (route: string): PageMeta =>
  metadata[route] ?? {
    title: 'Page Not Found | Meridin & Co.',
    description: 'The page you requested could not be found. Return to Meridin & Co. for website security audits and hardening.',
  };

const PageIntro: React.FC<{ eyebrow: string; title: string; description: string }> = ({ eyebrow, title, description }) => (
  <div className="reveal mb-12 md:mb-20 border-l border-white/10 pl-6 md:pl-12">
    <span className="text-[10px] md:text-[11px] font-bold text-white/40 tracking-[0.3em] uppercase block mb-5">{eyebrow}</span>
    <h1 className="font-serif-luxury text-4xl sm:text-5xl md:text-7xl text-white tracking-tight leading-[1.05] mb-6">{title}</h1>
    <p className="text-base md:text-xl text-zinc-400 font-light max-w-3xl leading-relaxed">{description}</p>
  </div>
);

const SectionHeading: React.FC<{ eyebrow?: string; title: string }> = ({ eyebrow, title }) => (
  <div className="mb-8">
    {eyebrow && <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 block mb-3">{eyebrow}</span>}
    <h2 className="font-serif-luxury text-2xl md:text-4xl text-white">{title}</h2>
  </div>
);

const ContentCard: React.FC<{ eyebrow?: string; title: string; children: React.ReactNode }> = ({ eyebrow, title, children }) => (
  <article className="price-card p-7 md:p-9">
    {eyebrow && <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.25em] mb-4">{eyebrow}</p>}
    <h3 className="font-serif-luxury text-xl md:text-2xl text-white mb-4">{title}</h3>
    <div className="text-sm text-zinc-400 leading-relaxed">{children}</div>
  </article>
);

const LinkButton: React.FC<{ path: Page; onNavigate: (page: Page) => void; children: React.ReactNode; secondary?: boolean }> = ({ path, onNavigate, children, secondary }) => (
  <a
    href={path}
    onClick={(event) => { event.preventDefault(); onNavigate(path); }}
    className={secondary
      ? 'inline-flex items-center justify-center px-6 py-4 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-white hover:bg-white/5 transition-colors'
      : 'pill-button inline-flex items-center justify-center px-7 py-4 text-[10px]'}
  >
    {children}
  </a>
);

const PageShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen pt-32 md:pt-40 pb-20 md:pb-32 bg-black">
    <div className="max-w-[1200px] mx-auto px-5 md:px-10">{children}</div>
  </div>
);

const HomePage: React.FC<RegionalContentPageProps> = ({ onNavigate, pricingRegion }) => (
  <>
    <section className="relative min-h-[88svh] flex items-center justify-center text-center px-5 pt-28 pb-20 bg-black overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="glow-blob -top-40 left-1/4 opacity-50" />
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)', backgroundSize: '100px 100px' }} />
      </div>
      <div className="max-w-5xl mx-auto relative z-10 space-y-7 md:space-y-9">
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/40">Website security, made practical</span>
        <h1 className="font-serif-luxury text-5xl sm:text-6xl md:text-8xl leading-[0.98] tracking-tight text-white">Your website,<br /><span className="italic text-white/55">audited and secured.</span></h1>
        <p className="text-lg md:text-2xl text-zinc-400 font-light leading-relaxed max-w-3xl mx-auto">Meridin &amp; Co. finds the security holes in your site and fixes them, so you don't have to.</p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-3">
          <LinkButton path="/contact" onNavigate={onNavigate}>Book a free 15-minute call</LinkButton>
          <LinkButton path="/pricing" onNavigate={onNavigate} secondary>See pricing</LinkButton>
        </div>
        <p className="text-[9px] text-zinc-600 uppercase tracking-[0.25em] pt-5">For startups · freelancers · small businesses · AI-built websites</p>
      </div>
    </section>

    <PageShell>
      <section className="mb-20 md:mb-28">
        <SectionHeading eyebrow="Who it's for" title="Security that fits a smaller team." />
        <div className="grid sm:grid-cols-2 gap-4 text-sm text-zinc-400">
          {['Startups and founders', 'Freelancers and small businesses', 'Owners of websites built with AI tools', 'Individuals reducing their digital exposure'].map((item) => (
            <div key={item} className="border border-white/5 bg-white/[0.02] rounded-2xl px-5 py-5 flex gap-3"><span className="text-white/40">—</span>{item}</div>
          ))}
        </div>
      </section>

      <section className="mb-20 md:mb-28">
        <div className="flex items-end justify-between gap-6 mb-8">
          <SectionHeading eyebrow="Services" title="Find the right starting point." />
          <LinkButton path="/services" onNavigate={onNavigate} secondary>All services</LinkButton>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <ContentCard title="Website Security Audit"><p>A clear, severity-ranked report that shows where your website is exposed.</p></ContentCard>
          <ContentCard title="Audit + Fix"><p>We assess your site, fix agreed issues, retest and share the results.</p></ContentCard>
          <ContentCard title="Personal Privacy Checkup"><p>A review of your digital footprint with practical steps to reduce public exposure.</p></ContentCard>
        </div>
      </section>

      <section className="mb-20 md:mb-28 grid md:grid-cols-2 gap-10 md:gap-16 items-start">
        <div>
          <SectionHeading eyebrow="How it works" title="A clear path from review to retest." />
          <ol className="space-y-5">
            {['Free scoping call', 'We test and report', 'We fix and retest'].map((step, index) => (
              <li key={step} className="flex gap-5 border-b border-white/5 pb-5">
                <span className="font-serif-luxury text-2xl text-white/30">0{index + 1}</span>
                <span className="text-sm text-zinc-300 pt-2">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-5">
          <ContentCard eyebrow="Example finding" title="Security headers">
            <p>A missing or incomplete security header can leave a browser with fewer protections than intended. A report explains the impact, affected pages and recommended fix in plain language.</p>
            <p className="text-[10px] text-zinc-600 mt-4 uppercase tracking-widest">Illustrative example — not a client finding</p>
          </ContentCard>
          <LinkButton path="/work" onNavigate={onNavigate} secondary>View sample findings</LinkButton>
        </div>
      </section>

      <section className="mb-20 md:mb-28 p-7 md:p-10 border border-white/10 rounded-3xl bg-white/[0.02] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-500 mb-2">Straightforward starting prices</p>
          <p className="font-serif-luxury text-3xl md:text-4xl">
            Audits from {getRegionalPrice(pricingPlans[0].india, pricingPlans[0].international, pricingRegion)}
          </p>
        </div>
        <LinkButton path="/pricing" onNavigate={onNavigate} secondary>Explore pricing</LinkButton>
      </section>

      <section className="text-center py-10 md:py-16">
        <SectionHeading eyebrow="Start with a conversation" title="Not sure what you need?" />
        <p className="text-zinc-400 mb-7">Tell us what you’re building. We’ll help you define a sensible next step.</p>
        <LinkButton path="/contact" onNavigate={onNavigate}>Book a free 15-minute call</LinkButton>
      </section>
    </PageShell>
  </>
);

const services = [
  {
    title: 'Website Security Audit',
    forWhom: 'Website owners who want to understand where their site may be weak.',
    checks: ['Login and authentication', 'Exposed keys and secrets', 'Input handling, including injection and cross-site scripting risks', 'Security headers and dependencies', 'Hosting and server configuration'],
    deliverable: 'A clear written report ranked by severity, with plain-language explanations and recommendations.',
    timeline: 'Typical timeline: around 3 days, depending on scope.',
  },
  {
    title: 'Audit + Fix',
    forWhom: 'Teams who want findings addressed, not just documented. Often a good fit for AI-built websites.',
    checks: ['Everything included in a Website Security Audit', 'Fixes for issues agreed in the written scope', 'Retesting of completed fixes'],
    deliverable: 'A final report that records findings, agreed changes and retest results.',
    timeline: 'Typical timeline: around 7 days, depending on scope.',
  },
  {
    title: 'Monthly Care',
    forWhom: 'Owners who want a regular check-in and an agreed amount of maintenance.',
    checks: ['Monthly rescan', 'Dependency updates', 'One fix per month', 'Alerts when a new issue appears'],
    deliverable: 'A monthly summary and a clear escalation path for newly observed issues.',
    timeline: 'Ongoing, billed monthly.',
  },
  {
    title: 'Personal Privacy Checkup',
    forWhom: 'Individuals who want to understand and reduce their public digital exposure.',
    checks: ['Review of public digital footprint', 'Account hardening guidance', 'Prioritized steps to reduce public exposure'],
    deliverable: 'A private review and practical, prioritized action plan.',
    timeline: 'Timeline confirmed after the scoping call.',
  },
];

const ServicesPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <PageIntro eyebrow="Services" title="Find the gaps. Fix what matters." description="Focused security work for websites, small teams and people who want practical next steps." />
    <div className="space-y-5">
      {services.map((service, index) => (
        <article key={service.title} className="price-card p-7 md:p-10 grid md:grid-cols-[1fr_1.2fr] gap-8">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-3">0{index + 1} / Service</p>
            <h2 className="font-serif-luxury text-2xl md:text-3xl text-white mb-4">{service.title}</h2>
            <p className="text-sm text-zinc-400 leading-relaxed">{service.forWhom}</p>
            <p className="text-xs text-zinc-500 mt-5">{service.timeline}</p>
          </div>
          <div className="space-y-5">
            <div><h3 className="text-[9px] uppercase tracking-[0.25em] text-zinc-500 font-bold mb-3">What we check</h3><ul className="space-y-2 text-sm text-zinc-300">{service.checks.map((check) => <li key={check} className="flex gap-3"><span className="text-zinc-600">—</span>{check}</li>)}</ul></div>
            <div><h3 className="text-[9px] uppercase tracking-[0.25em] text-zinc-500 font-bold mb-2">What you get</h3><p className="text-sm text-zinc-400 leading-relaxed">{service.deliverable}</p></div>
          </div>
        </article>
      ))}
    </div>
    <div className="mt-10"><LinkButton path="/contact" onNavigate={onNavigate}>Discuss your scope</LinkButton></div>
  </PageShell>
);

const PricingPage: React.FC<RegionalContentPageProps> = ({ onNavigate, pricingRegion }) => (
  <PageShell>
    <PageIntro eyebrow="Transparent starting prices" title="Know the cost before we start." description="Choose a starting point for your website or privacy work. We confirm exact scope, price and timeline in writing before testing begins." />
    <p
      role={pricingRegion === 'unavailable' ? 'alert' : 'status'}
      className="text-sm text-zinc-400 mb-6"
    >
      {pricingRegion === 'loading' && 'Detecting your country to show the correct currency...'}
      {pricingRegion === 'india' && 'Showing prices in INR for visitors in India.'}
      {pricingRegion === 'international' && 'Showing prices in USD for visitors outside India.'}
      {pricingRegion === 'unavailable' && (
        <>We could not detect your country. Please <a href="/contact" onClick={(event) => { event.preventDefault(); onNavigate('/contact'); }} className="text-white underline">contact us</a> to confirm pricing.</>
      )}
    </p>
    <div className="grid md:grid-cols-2 gap-5">
      {pricingPlans.map((plan) => (
        <article key={plan.id} className="price-card p-7 md:p-9 flex flex-col">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-3">Website security</p>
          <h2 className="font-serif-luxury text-2xl md:text-3xl text-white">{plan.name}</h2>
          <p className="text-sm text-zinc-400 mt-3 min-h-10">{plan.summary}</p>
          <div className="border-y border-white/5 py-5 my-6">
            <p className="text-[8px] uppercase tracking-widest text-zinc-600 mb-1">
              {pricingRegion === 'india' ? 'India · INR' : pricingRegion === 'international' ? 'International · USD' : 'Local price'}
            </p>
            <p className="text-white font-medium">
              {getRegionalPrice(plan.india, plan.international, pricingRegion)}
            </p>
          </div>
          <ul className="space-y-3 text-sm text-zinc-300 mb-6">{plan.includes.map((item) => <li key={item} className="flex gap-3"><span className="text-zinc-500">✓</span>{item}</li>)}</ul>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-auto">Typical timeline: {plan.timeline}</p>
          {plan.checkoutDepositPaise !== null && pricingRegion === 'india' ? (
            <div className="mt-6">
              <p className="text-[10px] text-zinc-500 mb-3">
                50% deposit: ₹{(plan.checkoutDepositPaise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
              <RazorpayCheckout planId={plan.id} />
            </div>
          ) : plan.checkoutDepositPaise !== null && pricingRegion === 'international' ? (
            <a href="/contact" onClick={(event) => { event.preventDefault(); onNavigate('/contact'); }} className="mt-6 inline-flex justify-center rounded-full border border-white/15 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white hover:bg-white/5">
              Arrange international payment
            </a>
          ) : plan.checkoutDepositPaise !== null ? (
            <p className="mt-6 text-xs text-zinc-500">
              {pricingRegion === 'loading' ? 'Payment options will appear after location is detected.' : 'Contact us to confirm pricing and payment options.'}
            </p>
          ) : (
            <a href="/contact" onClick={(event) => { event.preventDefault(); onNavigate('/contact'); }} className="mt-6 inline-flex justify-center rounded-full border border-white/15 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white hover:bg-white/5">
              {plan.id === 'monthly-care' ? 'Request monthly plan' : 'Request a quote'}
            </a>
          )}
        </article>
      ))}
    </div>

    <section className="mt-8 price-card p-7 md:p-9">
      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-3">Personal privacy</p>
      <h2 className="font-serif-luxury text-2xl text-white">Personal Privacy Checkup</h2>
      <p className="text-sm text-zinc-400 mt-4">
        {getRegionalPrice(privacyCheckupPrice.india, privacyCheckupPrice.international, pricingRegion)}, depending on scope.
      </p>
    </section>

    <section className="mt-10 border border-white/5 rounded-3xl p-7 md:p-9 bg-white/[0.02]">
      <SectionHeading eyebrow="Payment and terms" title="Simple, written terms." />
      <p className="text-sm text-zinc-400 leading-relaxed">Razorpay checkout is available for eligible fixed-price India packages and collects a 50% upfront deposit; the balance is due on delivery. Monthly Care and scope-dependent services are quoted and invoiced after agreement. Written scope before any work starts. Other accepted methods: UPI, bank transfer, cards through Razorpay or Stripe, and PayPal for international clients. Crypto may be discussed as an optional method on request.</p>
      <p className="text-sm text-zinc-500 mt-4">Need something custom? <a href="/contact" onClick={(event) => { event.preventDefault(); onNavigate('/contact'); }} className="text-white underline underline-offset-4">Request a quote.</a></p>
    </section>

    <section className="mt-16">
      <SectionHeading eyebrow="FAQ" title="Common questions." />
      <FaqList />
      <div className="mt-6"><LinkButton path="/faq" onNavigate={onNavigate} secondary>All FAQs</LinkButton></div>
    </section>
  </PageShell>
);

const processSteps = [
  ['Scoping call (free, 15 minutes)', 'We understand your website, goals and concerns.'],
  ['Agreement', 'We agree on the written scope, price and NDA, then receive signed permission to test.'],
  ['Testing', 'We review only the systems and areas explicitly covered by the authorization.'],
  ['Report', 'You receive findings ranked by severity, with plain-language explanations.'],
  ['Fixes', 'For Audit + Fix and above, we address the issues agreed in the scope.'],
  ['Retest', 'We check the agreed fixes and document the results.'],
];

const ProcessPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <PageIntro eyebrow="Process" title="Careful, scoped, documented." description="Each engagement has a clear boundary, written permission and an understandable outcome." />
    <aside className="mb-10 p-6 md:p-8 border border-white/15 rounded-2xl bg-white/[0.03]">
      <p className="font-serif-luxury text-xl md:text-2xl text-white">We only test systems you own or have given us written permission to test.</p>
    </aside>
    <ol className="grid md:grid-cols-2 gap-4">
      {processSteps.map(([title, detail], index) => (
        <li key={title} className="price-card p-6 md:p-8 flex gap-5">
          <span className="font-serif-luxury text-3xl text-white/30">0{index + 1}</span>
          <div><h2 className="font-serif-luxury text-xl text-white mb-2">{title}</h2><p className="text-sm text-zinc-400 leading-relaxed">{detail}</p></div>
        </li>
      ))}
    </ol>
    <div className="mt-10"><LinkButton path="/contact" onNavigate={onNavigate}>Book a scoping call</LinkButton></div>
  </PageShell>
);

const WorkPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <PageIntro eyebrow="Work / Findings" title="Evidence over big claims." description="This page will show practical examples without exposing client information or implying work that has not been approved for publication." />
    <div className="grid md:grid-cols-2 gap-5">
      <ContentCard eyebrow="Download" title="Sample audit report">
        <p>The redacted sample report will be added when supplied by the owner. No client report is currently available to download.</p>
        <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-4">Owner asset pending</p>
      </ContentCard>
      <ContentCard eyebrow="Illustrative only" title="Example finding: security headers">
        <p>Some responses may omit browser security headers. A real report records affected URLs, risk, remediation guidance and retest status. This example is not from a client engagement.</p>
      </ContentCard>
      <ContentCard eyebrow="Labs & CTF" title="Research notes">
        <p>Clearly labelled write-ups from Meridin's own test labs and CTF work will be published here as they are prepared.</p>
        <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-4">No write-ups supplied yet</p>
      </ContentCard>
      <ContentCard eyebrow="Client work" title="Case studies">
        <p>A reserved space for anonymized case studies, published only when the work is real and the client has approved disclosure.</p>
        <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-4">No client stories or testimonials are published</p>
      </ContentCard>
    </div>
    <div className="mt-10"><LinkButton path="/contact" onNavigate={onNavigate}>Ask about a security audit</LinkButton></div>
  </PageShell>
);

const AboutPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <PageIntro eyebrow="About Meridin & Co." title="Practical security, clearly explained." description="Meridin & Co. helps small teams and individuals understand website security risks and make useful improvements." />
    <section className="grid md:grid-cols-[0.8fr_1.2fr] gap-8 md:gap-14">
      <div className="border border-white/10 rounded-3xl bg-white/[0.02] min-h-64 flex items-center justify-center text-center p-8">
        <p className="text-xs text-zinc-600 uppercase tracking-[0.2em]">Founder photo will be added when supplied</p>
      </div>
      <div className="space-y-6">
        <ContentCard eyebrow="Founder" title="Founder name and bio pending">
          <p>The founder's name, photo and biography will be added after the owner supplies and approves them.</p>
        </ContentCard>
        <ContentCard eyebrow="Background" title="Experience and credentials">
          <p>Cybersecurity and digital forensics studies, CTF experience and certifications will be listed here once verified details are supplied.</p>
        </ContentCard>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            ['Discretion', 'Handle each engagement with care.'],
            ['Clear reporting', 'Explain findings in plain language.'],
            ['Fixes, not just findings', 'Help close the agreed gaps.'],
          ].map(([title, text]) => <div key={title} className="p-5 border border-white/5 rounded-2xl"><h2 className="text-xs font-bold text-white mb-2">{title}</h2><p className="text-xs text-zinc-500 leading-relaxed">{text}</p></div>)}
        </div>
        <p className="text-xs text-zinc-600">LinkedIn profile link will be added when provided by the owner.</p>
      </div>
    </section>
    <div className="mt-10"><LinkButton path="/contact" onNavigate={onNavigate}>Get in touch</LinkButton></div>
  </PageShell>
);

const blogItems = [
  { title: '10 security holes we keep finding in AI-generated websites', category: 'Website security', readTime: '6 min read', path: articlePath },
];

const BlogPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <PageIntro eyebrow="Blog" title="Security notes for the web you build." description="Practical, plain-language guidance for founders, freelancers and small teams." />
    <div className="grid md:grid-cols-2 gap-5">
      {blogItems.map((post) => (
        <a key={post.path} href={post.path} onClick={(event) => { event.preventDefault(); onNavigate(post.path); }} className="price-card p-7 md:p-9 block">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-5">{post.category} · {post.readTime}</p>
          <h2 className="font-serif-luxury text-2xl md:text-3xl text-white leading-snug">{post.title}</h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 inline-block mt-8">Read article →</span>
        </a>
      ))}
    </div>
  </PageShell>
);

const articleTopics = [
  ['Secrets committed to a repository', 'Keep API keys and credentials out of source control. Use environment-based secret storage and rotate any secret that was exposed.'],
  ['Authentication that is too trusting', 'Check that login, password reset and account recovery flows verify identity consistently and do not reveal unnecessary account details.'],
  ['Missing server-side authorization', 'A hidden button is not access control. Confirm that the server checks permissions for every protected action and record.'],
  ['Unvalidated user input', 'Validate data at the server boundary and use safe query APIs and output encoding appropriate to each context.'],
  ['Unsafe HTML rendering', 'Treat user-controlled content as untrusted. Avoid injecting it as HTML unless it is safely sanitized for the exact use case.'],
  ['Overly permissive cross-origin settings', 'Limit cross-origin access to the origins and methods that the application actually needs.'],
  ['Missing browser security headers', 'Review Content Security Policy and other browser security headers for the site’s actual architecture.'],
  ['Outdated dependencies', 'Track direct and transitive dependencies, remove packages you no longer use and review updates before deployment.'],
  ['Development settings in production', 'Disable debug routes, verbose error pages, sample accounts and development-only configuration before publishing.'],
  ['Backups and admin surfaces left exposed', 'Protect administrative interfaces and backups, and make sure deployment artifacts do not reveal private data or source files.'],
];

const ArticlePage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <article>
      <div className="mb-10">
        <a href="/blog" onClick={(event) => { event.preventDefault(); onNavigate('/blog'); }} className="text-[9px] uppercase tracking-[0.3em] text-zinc-500 hover:text-white">← Blog</a>
      </div>
      <PageIntro eyebrow="Website security · Practical guide" title="10 security holes we keep finding in AI-generated websites" description="AI tools can speed up a launch, but generated code still needs the same careful review as any other application. Use this checklist before and after publishing." />
      <div className="max-w-3xl space-y-6 text-zinc-300">
        <p className="text-sm leading-relaxed text-zinc-400">This is a defensive checklist, not a substitute for testing your specific application. Only assess systems you own or have written permission to test.</p>
        {articleTopics.map(([title, body], index) => (
          <section key={title} className="border-t border-white/10 pt-6">
            <h2 className="font-serif-luxury text-xl md:text-2xl text-white mb-3">{index + 1}. {title}</h2>
            <p className="text-sm leading-relaxed text-zinc-400">{body}</p>
          </section>
        ))}
        <div className="pt-8"><LinkButton path="/contact" onNavigate={onNavigate}>Ask about an audit</LinkButton></div>
      </div>
    </article>
  </PageShell>
);

const faqItems = [
  {
    question: 'Do you need access to my code?',
    answer: 'Not always. The Scan plan only needs your website URL, since we test it from the outside. For Audit + Fix and higher plans, we need access to your code and hosting so we can fix what we find. We ask for the minimum access required, preferably a read-only or temporary account, and you can revoke it as soon as the work is done.',
  },
  {
    question: 'How long does an audit take?',
    answer: 'A Scan takes about 3 days and an Audit + Fix about 7 days. Larger sites or the Secure & Clean-up plan can take 2 to 3 weeks. The clock starts once the scope and written permission are signed, and we confirm the exact timeline on your free scoping call.',
  },
  {
    question: 'Will testing break my site?',
    answer: 'We use non-destructive testing and do not run heavy load or denial-of-service tests. Where possible, we test on a staging copy, and we take a backup before making any fix. We also agree on testing windows with you in advance, so nothing surprises you.',
  },
  {
    question: 'Do you sign an NDA?',
    answer: 'Yes. We sign an NDA and a written authorization before any work begins. Your findings and data stay confidential and are only shared with you.',
  },
  {
    question: 'What if you find nothing?',
    answer: 'You are paying for a thorough check, not for a list of problems. If the site is clean, you still get a report showing what we tested and which checks passed. In practice, we nearly always find at least some hardening improvements, and we will tell you plainly if the site is in good shape.',
  },
  {
    question: 'Do you work with clients outside India?',
    answer: 'Yes. All work is done remotely and in English, and international pricing is listed in US dollars. Calls can be scheduled across time zones.',
  },
  {
    question: 'How do I pay?',
    answer: 'In India you can pay by UPI, bank transfer or card. International clients can pay by card or PayPal. We take 50% upfront and 50% on delivery, after we agree the scope and price in writing.',
  },
];

const FaqList: React.FC = () => (
  <div className="space-y-3">
    {faqItems.map(({ question, answer }) => (
      <details key={question} className="group border border-white/10 rounded-2xl bg-white/[0.02] px-5 md:px-7">
        <summary className="cursor-pointer list-none py-5 flex justify-between gap-4 text-sm text-white">
          <span>{question}</span><span className="text-zinc-500 group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
        </summary>
        <p className="pb-5 text-sm text-zinc-400 leading-relaxed">{answer}</p>
      </details>
    ))}
  </div>
);

const FaqPage: React.FC = () => (
  <PageShell>
    <PageIntro eyebrow="FAQ" title="Questions, answered plainly." description="Details on access, timelines, safe testing, confidentiality and payment." />
    <FaqList />
  </PageShell>
);

const ContactPage: React.FC<{ pricingRegion: PricingRegion }> = ({ pricingRegion }) => {
  const [emailDraftOpened, setEmailDraftOpened] = useState(false);
  const bookingUrl = import.meta.env.VITE_BOOKING_URL as string | undefined;
  const budgetOptions = pricingRegion === 'india'
    ? ['Under ₹10,000', '₹10,000–₹25,000', '₹25,000–₹50,000', 'Above ₹50,000', 'Not sure yet']
    : pricingRegion === 'international'
      ? ['Under $150', '$150–$400', '$400–$800', 'Above $800', 'Not sure yet']
      : ['Not sure yet'];

  const submitEnquiry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      website: String(formData.get('website') ?? ''),
      need: String(formData.get('need') ?? ''),
      budget: String(formData.get('budget') ?? ''),
      authorized: formData.get('authorized') === 'on' ? 'Yes' : 'No',
    };
    const subject = encodeURIComponent(`Website security enquiry: ${values.name}`);
    const body = encodeURIComponent(
      `Name: ${values.name}\nEmail: ${values.email}\nWebsite: ${values.website}\nWhat I need: ${values.need}\nBudget range: ${values.budget}\nI own or am authorized to test this site: ${values.authorized}`,
    );
    setEmailDraftOpened(true);
    window.location.href = `mailto:support@meridin.co.in?subject=${subject}&body=${body}`;
  };

  return (
    <PageShell>
      <PageIntro eyebrow="Contact / Book a call" title="Start with a free 15-minute call." description="Tell us what you are building and what you want to protect. We reply within one business day." />
      <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-start">
        <section id="booking" className="price-card p-6 md:p-8">
          <h2 className="font-serif-luxury text-2xl text-white mb-3">Book a call</h2>
          {bookingUrl ? (
            <iframe title="Book a free 15-minute call" src={bookingUrl} loading="lazy" className="w-full min-h-[600px] rounded-xl border border-white/10" />
          ) : (
            <div className="min-h-64 border border-white/5 bg-white/[0.02] rounded-2xl flex flex-col items-center justify-center text-center p-7">
              <p className="text-sm text-zinc-300 mb-2">Booking calendar link coming soon.</p>
              <p className="text-xs text-zinc-600">The calendar embed will appear here when the owner provides its URL.</p>
              <a href="mailto:support@meridin.co.in?subject=Free%2015-minute%20scoping%20call" className="mt-6 text-[10px] uppercase tracking-[0.2em] text-white underline underline-offset-4">Email to arrange a time</a>
            </div>
          )}
        </section>

        <section className="price-card p-6 md:p-8">
          <h2 className="font-serif-luxury text-2xl text-white mb-2">Send an enquiry</h2>
          <p className="text-xs text-zinc-500 mb-7">Your email app will open with these details filled in. It will not be sent automatically.</p>
          <form onSubmit={submitEnquiry} className="space-y-5">
            <div><label htmlFor="contact-name" className="form-label">Name</label><input id="contact-name" name="name" required autoComplete="name" className="form-input" /></div>
            <div><label htmlFor="contact-email" className="form-label">Email</label><input id="contact-email" name="email" required type="email" autoComplete="email" className="form-input" /></div>
            <div><label htmlFor="contact-website" className="form-label">Website URL</label><input id="contact-website" name="website" required type="url" placeholder="https://" className="form-input" /></div>
            <div><label htmlFor="contact-need" className="form-label">What do you need?</label><textarea id="contact-need" name="need" required rows={3} className="form-input resize-y" /></div>
            <div>
              <label htmlFor="contact-budget" className="form-label">
                Budget range{pricingRegion === 'india' ? ' (INR)' : pricingRegion === 'international' ? ' (USD)' : ''}
              </label>
              <select id="contact-budget" name="budget" required defaultValue="" className="form-input">
                <option value="" disabled>{pricingRegion === 'loading' ? 'Detecting your location...' : 'Select a range'}</option>
                {budgetOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <label className="flex items-start gap-3 text-xs text-zinc-400 leading-relaxed"><input name="authorized" required type="checkbox" className="mt-1 accent-white" /><span>I confirm that I own this website or am authorized to request security testing for it.</span></label>
            <button type="submit" className="pill-button w-full py-4">Prepare email enquiry</button>
            {emailDraftOpened && <p role="status" className="text-xs text-zinc-300">If your email app did not open, email <a href="mailto:support@meridin.co.in" className="underline">support@meridin.co.in</a> with your enquiry.</p>}
          </form>
        </section>
      </div>
      <p className="text-xs text-zinc-500 mt-8">
        Email: <a href={`mailto:${POLICY_CONTACT.email}`} className="text-white hover:underline">{POLICY_CONTACT.email}</a>
        {' · Phone: '}
        <a href={POLICY_CONTACT.phoneHref} className="text-white hover:underline">{POLICY_CONTACT.phone}</a>
        {' · We reply within one business day.'}
      </p>
    </PageShell>
  );
};

const legalPages: Record<string, { title: string; description: string }> = {
  '/scope-authorization': { title: 'Scope & Authorization', description: 'The final scope and authorization terms will be supplied by the owner. Work will not begin without written scope and permission to test.' },
  '/responsible-disclosure': { title: 'Responsible Disclosure', description: 'The final disclosure process and response expectations will be supplied by the owner before publication.' },
};

const LegalPage: React.FC<{ route: string }> = ({ route }) => {
  const page = legalPages[route];
  return (
    <PageShell>
      <PageIntro eyebrow="Legal" title={page.title} description={page.description} />
      <div className="max-w-3xl border border-white/10 bg-white/[0.02] rounded-3xl p-7 md:p-10">
        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-4">Owner content pending</p>
        <p className="text-sm text-zinc-400 leading-relaxed">This page is a placeholder, not a complete legal policy. The business registration details and approved text have not yet been provided. Please contact <a href="mailto:support@meridin.co.in" className="text-white underline">support@meridin.co.in</a> with questions.</p>
      </div>
    </PageShell>
  );
};

const NotFoundPage: React.FC<ContentPageProps> = ({ onNavigate }) => (
  <PageShell>
    <div className="min-h-[55vh] flex flex-col justify-center items-center text-center">
      <span className="font-serif-luxury text-6xl text-white/30 mb-5">404</span>
      <h1 className="font-serif-luxury text-4xl md:text-6xl text-white mb-5">Page not found.</h1>
      <p className="text-zinc-500 mb-8">That address does not match a page on this site.</p>
      <LinkButton path="/" onNavigate={onNavigate}>Return home</LinkButton>
    </div>
  </PageShell>
);

export const ContentPage: React.FC<ContentPageProps> = (props) => {
  const pricingRegion = usePricingRegion();
  const pageProps = { ...props, pricingRegion };

  switch (props.route) {
    case '/': return <HomePage {...pageProps} />;
    case '/services': return <ServicesPage {...pageProps} />;
    case '/pricing': return <PricingPage {...pageProps} />;
    case '/process': return <ProcessPage {...pageProps} />;
    case '/work': return <WorkPage {...pageProps} />;
    case '/about': return <AboutPage {...pageProps} />;
    case '/blog': return <BlogPage {...pageProps} />;
    case articlePath: return <ArticlePage {...pageProps} />;
    case '/faq': return <FaqPage />;
    case '/contact': return <ContactPage pricingRegion={pricingRegion} />;
    case '/terms':
    case '/privacy':
    case '/refund-policy':
    case '/cancellation-policy':
      return <PolicyPage route={props.route} onNavigate={props.onNavigate} />;
    case '/scope-authorization':
    case '/responsible-disclosure': return <LegalPage route={props.route} />;
    default: return <NotFoundPage {...props} />;
  }
};
