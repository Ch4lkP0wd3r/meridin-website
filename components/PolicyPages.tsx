import React from 'react';
import { Page } from '../App';

export type PolicyRoute = '/terms' | '/privacy' | '/refund-policy' | '/cancellation-policy';

interface PolicyPageProps {
  route: PolicyRoute;
  onNavigate: (page: Page) => void;
}

interface PolicySummary {
  route: PolicyRoute;
  title: string;
  metaTitle: string;
  metaDescription: string;
}

export const POLICY_PAGES: PolicySummary[] = [
  {
    route: '/terms',
    title: 'Terms & Conditions',
    metaTitle: 'Terms & Conditions | Meridin & Co.',
    metaDescription: 'Terms & Conditions governing the use of meridin.co.in and cybersecurity services provided by Meridin & Co.',
  },
  {
    route: '/privacy',
    title: 'Privacy Policy',
    metaTitle: 'Privacy Policy | Meridin & Co.',
    metaDescription: 'How Meridin & Co. collects, uses and protects personal data in line with Indian law, including the DPDP Act, 2023.',
  },
  {
    route: '/refund-policy',
    title: 'Refund Policy',
    metaTitle: 'Refund Policy | Meridin & Co.',
    metaDescription: 'Refund rules, timelines and request process for services sold by Meridin & Co.',
  },
  {
    route: '/cancellation-policy',
    title: 'Cancellation Policy',
    metaTitle: 'Cancellation Policy | Meridin & Co.',
    metaDescription: 'How to cancel or reschedule projects and Monthly Care plans with Meridin & Co.',
  },
];

// Owner details used in the contact box across all four policy pages.
// Update phone, address, email, and supportHours before submitting links to Razorpay.
export const POLICY_CONTACT = {
  businessName: 'Meridin & Co (sole proprietorship, Udyam registered)',
  proprietor: 'Dhairya Singh Dhaila',
  email: 'support@meridin.co.in',
  phone: '[Owner to add phone number]',
  address: '[Owner to add business address]',
  supportHours: 'Monday to Saturday, 10:00 to 18:00 IST',
};

const LAST_UPDATED = '8 December 2026';

interface PolicySection {
  id: string;
  heading: string;
  content: React.ReactNode;
}

const PolicyLink: React.FC<{
  path: Page;
  onNavigate: (page: Page) => void;
  children: React.ReactNode;
}> = ({ path, onNavigate, children }) => (
  <a
    href={path}
    onClick={(event) => {
      event.preventDefault();
      onNavigate(path);
    }}
    className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
  >
    {children}
  </a>
);

const buildTermsSections = (onNavigate: (page: Page) => void): PolicySection[] => [
  {
    id: 'our-services',
    heading: '1. Our services',
    content: (
      <p>
        Meridin &amp; Co provides cybersecurity services delivered online, including website security audits, remediation of
        security issues (&ldquo;Audit + Fix&rdquo;), secure clean-up of websites, monthly security maintenance (&ldquo;Monthly
        Care&rdquo;), and personal digital privacy checkups. The exact scope, price and timeline of each project are agreed in
        writing before work begins (the &ldquo;Scope&rdquo;).
      </p>
    ),
  },
  {
    id: 'authorization-to-test',
    heading: '2. Authorization to test',
    content: (
      <p>
        We only test systems that you own or that you have given us written permission to test. Before any testing, you must
        confirm in writing that you are the owner or an authorized representative of the systems in scope. We may refuse or stop
        any work where authorization is unclear. You are responsible for informing any third party (such as your hosting
        provider) where their permission is required.
      </p>
    ),
  },
  {
    id: 'your-responsibilities',
    heading: '3. Your responsibilities',
    content: (
      <>
        <p>You agree to:</p>
        <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
          <li>
            give us accurate information and the access we need, such as site URLs, test accounts, or code and hosting access,
            within the agreed Scope;
          </li>
          <li>keep a recent backup of your website and data before work starts;</li>
          <li>respond to our questions in a reasonable time, since delays on your side may extend the timeline;</li>
          <li>not use our reports or findings to attack, harm or gain unauthorized access to any system.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'pricing-and-payment',
    heading: '4. Pricing and payment',
    content: (
      <>
        <p>
          Prices are shown on the Website in Indian Rupees (INR) for clients in India and in US dollars for international
          clients, and may change without affecting a project already agreed in writing. Unless the Scope says otherwise, we
          take 50% of the fee upfront and 50% on delivery. Monthly Care is billed monthly in advance. Applicable taxes,
          including GST where we are required to charge it, are added to the price.
        </p>
        <p>
          Online payments are processed by Razorpay and other payment partners we may list on the Website. We do not store
          your card number, CVV or net-banking credentials. Payments are subject to the payment partner&apos;s own terms.
        </p>
      </>
    ),
  },
  {
    id: 'timelines',
    heading: '5. Timelines',
    content: (
      <p>
        Timelines on the Website are estimates and start once the Scope is agreed, authorization is signed, and the upfront
        payment is received. We will tell you if a delay is likely.
      </p>
    ),
  },
  {
    id: 'no-guarantee',
    heading: '6. No guarantee of absolute security',
    content: (
      <p>
        Security testing reduces risk but cannot prove that a system is completely secure. Our reports reflect the state of
        your systems at the time of testing and within the agreed Scope. We do not guarantee that all vulnerabilities will be
        found, that your systems will never be breached, or that fixes will protect against future or unknown threats.
      </p>
    ),
  },
  {
    id: 'testing-risks',
    heading: '7. Testing risks',
    content: (
      <p>
        We use non-destructive methods and take care to avoid disruption. Some testing can still cause unexpected effects on
        live systems. Where possible we test on a staging copy and agree testing windows with you in advance. Make sure you
        have a backup before work starts.
      </p>
    ),
  },
  {
    id: 'confidentiality',
    heading: '8. Confidentiality',
    content: (
      <p>
        We keep your information, systems access and findings confidential. We do not share them with anyone except people who
        need them to deliver the service for you, and as required by law. On request, we will sign a separate non-disclosure
        agreement (NDA). When the project ends, we delete or return any access credentials and client data we hold, subject to
        section 11 of the{' '}
        <PolicyLink path="/privacy" onNavigate={onNavigate}>
          Privacy Policy
        </PolicyLink>
        .
      </p>
    ),
  },
  {
    id: 'intellectual-property',
    heading: '9. Intellectual property',
    content: (
      <p>
        You keep ownership of your website, code and data. We keep ownership of our methods, tools, templates and any
        pre-existing material. Once the fee is paid in full, you receive the right to use the reports and any fixes we deliver
        for your own business. We may mention that we worked with you only if you give us written permission.
      </p>
    ),
  },
  {
    id: 'third-party-services',
    heading: '10. Third-party services',
    content: (
      <p>
        Our work may involve third-party tools, hosting or code libraries. We are not responsible for outages, changes or faults
        in services that we do not control.
      </p>
    ),
  },
  {
    id: 'limitation-of-liability',
    heading: '11. Limitation of liability',
    content: (
      <p>
        To the maximum extent permitted by law, Meridin &amp; Co is not liable for any indirect, incidental or consequential
        loss, including loss of profit, data or business, arising from the use of our services. Our total liability for any
        claim relating to a service is limited to the fees you paid for that service. Nothing in these Terms limits liability
        that cannot be limited under Indian law.
      </p>
    ),
  },
  {
    id: 'prohibited-use',
    heading: '12. Prohibited use',
    content: (
      <p>
        You may not use our services or the Website for any unlawful purpose, to access systems you do not have permission to
        test, or to harass or harm others. We may refuse or end service immediately if we reasonably believe these Terms are
        being broken or the work is unlawful.
      </p>
    ),
  },
  {
    id: 'refunds-and-cancellation',
    heading: '13. Refunds and cancellation',
    content: (
      <p>
        Refunds are governed by our{' '}
        <PolicyLink path="/refund-policy" onNavigate={onNavigate}>
          Refund Policy at /refund-policy
        </PolicyLink>{' '}
        and cancellations by our{' '}
        <PolicyLink path="/cancellation-policy" onNavigate={onNavigate}>
          Cancellation Policy at /cancellation-policy
        </PolicyLink>
        . Both form part of these Terms.
      </p>
    ),
  },
  {
    id: 'privacy',
    heading: '14. Privacy',
    content: (
      <p>
        Our{' '}
        <PolicyLink path="/privacy" onNavigate={onNavigate}>
          Privacy Policy at /privacy
        </PolicyLink>{' '}
        explains how we handle personal data and forms part of these Terms.
      </p>
    ),
  },
  {
    id: 'changes-to-terms',
    heading: '15. Changes to these Terms',
    content: (
      <p>
        We may update these Terms from time to time. The updated version will be posted on this page with a new &ldquo;Last
        updated&rdquo; date. A project already agreed in writing continues on the Terms that applied when it was agreed, unless
        both sides agree otherwise.
      </p>
    ),
  },
  {
    id: 'governing-law',
    heading: '16. Governing law and disputes',
    content: (
      <p>
        These Terms are governed by the laws of India. We will try to resolve any dispute through discussion first. If it cannot
        be resolved, the courts at Gautam Buddha Nagar, Uttar Pradesh, will have jurisdiction.
      </p>
    ),
  },
  {
    id: 'contact',
    heading: '17. Contact',
    content: (
      <p>For any questions about these Terms, contact us at the details in the contact box on this page.</p>
    ),
  },
];

const buildPrivacySections = (): PolicySection[] => [
  {
    id: 'who-is-responsible',
    heading: '1. Who is responsible',
    content: (
      <p>
        Meridin &amp; Co, a sole proprietorship run by Dhairya Singh Dhaila, is responsible for the personal data described here.
        Our contact details are in the contact box on this page.
      </p>
    ),
  },
  {
    id: 'what-we-collect',
    heading: '2. What we collect',
    content: (
      <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
        <li>
          <strong className="font-medium text-white">Information you give us:</strong> your name, email address, phone number,
          website URL, company name and the details you put in the contact form, booking form or emails.
        </li>
        <li>
          <strong className="font-medium text-white">Payment information:</strong> payments are processed by Razorpay and other
          payment partners. We receive confirmation of payment and basic details such as your name, amount and transaction
          reference. We do not see or store your full card number, CVV or net-banking credentials.
        </li>
        <li>
          <strong className="font-medium text-white">Project information:</strong> when you hire us, we may handle access
          details, code, configuration data and system information needed to deliver the service. This is covered by section 8
          below.
        </li>
        <li>
          <strong className="font-medium text-white">Website usage data:</strong> limited technical data such as pages visited,
          browser type and approximate location, collected through privacy-respecting analytics. We do not use this to identify
          you personally.
        </li>
      </ul>
    ),
  },
  {
    id: 'why-we-use-your-data',
    heading: '3. Why we use your data',
    content: (
      <>
        <p>We use personal data to:</p>
        <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
          <li>reply to your enquiries and book calls;</li>
          <li>prepare quotes, agreements and invoices and deliver the services you buy;</li>
          <li>process payments and prevent fraud;</li>
          <li>meet our legal, tax and accounting obligations;</li>
          <li>improve the Website and our services.</li>
        </ul>
        <p>
          We use your data only for these purposes and based on your consent, our contract with you, or a legal obligation.
        </p>
      </>
    ),
  },
  {
    id: 'who-we-share-it-with',
    heading: '4. Who we share it with',
    content: (
      <>
        <p>We do not sell your personal data. We share it only with:</p>
        <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
          <li>payment partners such as Razorpay, to process payments;</li>
          <li>
            service providers we use to run the business, such as hosting, email, booking and analytics tools, who may only use
            your data to provide that service to us;
          </li>
          <li>authorities, where the law requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'cookies',
    heading: '5. Cookies',
    content: (
      <p>
        The Website uses only the cookies needed for it to work and, if enabled, privacy-friendly analytics. We do not use
        advertising cookies. You can block or delete cookies in your browser settings.
      </p>
    ),
  },
  {
    id: 'how-long-we-keep-data',
    heading: '6. How long we keep data',
    content: (
      <p>
        We keep enquiry data for as long as needed to respond and for a reasonable period afterwards. Invoice and payment
        records are kept for the period required by Indian tax and accounting law. Project data and access credentials are
        deleted or returned within a reasonable time after the project ends, unless you ask us to keep them.
      </p>
    ),
  },
  {
    id: 'how-we-protect-your-data',
    heading: '7. How we protect your data',
    content: (
      <p>
        We use reasonable security measures such as encryption in transit, access controls, strong authentication and
        minimum-necessary access. No system is completely secure, so we cannot guarantee absolute security. If a data breach
        affects you, we will tell you and the authorities as the law requires.
      </p>
    ),
  },
  {
    id: 'client-system-data',
    heading: '8. Client system data',
    content: (
      <p>
        When we test or fix your systems, we may see data that belongs to you or your users. We access only what is needed
        within the agreed Scope, keep it confidential, do not copy it beyond what the work needs, and do not use it for any
        other purpose. You are responsible for having the right to give us access to that data.
      </p>
    ),
  },
  {
    id: 'your-rights',
    heading: '9. Your rights',
    content: (
      <>
        <p>Under the Digital Personal Data Protection Act, 2023, you may ask us to:</p>
        <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
          <li>tell us what personal data of yours we hold and how it is used;</li>
          <li>correct or update your data;</li>
          <li>erase your data, where we are not required to keep it;</li>
          <li>withdraw your consent at any time, which does not affect earlier lawful use.</li>
        </ul>
        <p>To use these rights, write to the email address in the contact box. We will respond within a reasonable time.</p>
      </>
    ),
  },
  {
    id: 'children',
    heading: '10. Children',
    content: (
      <p>
        Our services are meant for businesses and adults. We do not knowingly collect personal data from children under 18. If
        you believe a child has given us data, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: 'links-to-other-sites',
    heading: '11. Links to other sites',
    content: (
      <p>The Website may link to other sites. We are not responsible for their privacy practices.</p>
    ),
  },
  {
    id: 'grievance-contact',
    heading: '12. Grievance contact',
    content: (
      <p>
        For any complaint about how we handle your data, contact: Dhairya Singh Dhaila, Meridin &amp; Co, using the email and
        address in the contact box. We will acknowledge your complaint and aim to resolve it within 30 days.
      </p>
    ),
  },
  {
    id: 'changes-to-this-policy',
    heading: '13. Changes to this policy',
    content: (
      <p>
        We may update this policy. The new version will be posted on this page with an updated &ldquo;Last updated&rdquo; date.
      </p>
    ),
  },
];

const refundSections: PolicySection[] = [
  {
    id: 'before-work-starts',
    heading: '1. Before work starts',
    content: (
      <p>
        If you cancel before we have begun any work on your project, you will get a full refund of what you paid, minus any
        non-refundable payment gateway fees charged to us.
      </p>
    ),
  },
  {
    id: 'after-work-has-started',
    heading: '2. After work has started',
    content: (
      <p>
        If you cancel after work has started, we will refund the part of the fee that relates to work not yet done. The fee for
        work already completed, including any report already delivered, is not refundable. We will explain the calculation to
        you in writing.
      </p>
    ),
  },
  {
    id: 'after-delivery',
    heading: '3. After delivery',
    content: (
      <p>
        Once the final report or fixes are delivered and accepted, the fee is not refundable, because the service has been
        provided. If you believe something delivered is wrong or incomplete within the agreed Scope, tell us within 7 days of
        delivery and we will correct it at no extra charge.
      </p>
    ),
  },
  {
    id: 'monthly-care',
    heading: '4. Monthly Care',
    content: (
      <p>
        Monthly Care is billed monthly in advance. You can cancel before your next billing date to avoid the next charge. We do
        not refund a month that has already started, unless we failed to deliver the agreed service for that month.
      </p>
    ),
  },
  {
    id: 'personal-privacy-checkup',
    heading: '5. Personal Privacy Checkup',
    content: <p>This service follows the same rules as sections 1 to 3 above.</p>,
  },
  {
    id: 'when-we-cancel',
    heading: '6. When we cancel',
    content: (
      <p>
        If we cannot carry out the work (for example, if we cannot get authorization, or we are unable to deliver the Scope), we
        will refund the amount you paid for work not delivered.
      </p>
    ),
  },
  {
    id: 'duplicate-or-wrong-payments',
    heading: '7. Duplicate or wrong payments',
    content: (
      <p>
        If you were charged twice or the wrong amount by mistake, email us with the payment reference and we will refund the
        extra amount in full.
      </p>
    ),
  },
  {
    id: 'how-to-request-a-refund',
    heading: '8. How to request a refund',
    content: (
      <p>
        Email the address in the contact box with your name, the email used for payment, the payment reference and the reason
        for your request. We will reply within 2 business days.
      </p>
    ),
  },
  {
    id: 'how-long-refunds-take',
    heading: '9. How long refunds take',
    content: (
      <p>
        Approved refunds are sent to the original payment method through Razorpay. They normally reach your account in 5 to 7
        working days, but the exact time depends on your bank or card issuer.
      </p>
    ),
  },
  {
    id: 'fees-and-taxes',
    heading: '10. Fees and taxes',
    content: (
      <p>
        Bank or gateway charges that cannot be recovered may be deducted from a refund, as stated above. Taxes are refunded in
        the same proportion as the fee.
      </p>
    ),
  },
];

const buildCancellationSections = (onNavigate: (page: Page) => void): PolicySection[] => [
  {
    id: 'cancelling-a-project',
    heading: '1. Cancelling a project',
    content: (
      <p>
        You can cancel any project by sending a written request (email is fine) to the address in the contact box. The request
        takes effect on the day we receive it. How much you are refunded depends on how far the work has progressed, as set out
        in our{' '}
        <PolicyLink path="/refund-policy" onNavigate={onNavigate}>
          Refund Policy at /refund-policy
        </PolicyLink>
        .
      </p>
    ),
  },
  {
    id: 'free-cancellation-window',
    heading: '2. Free cancellation window',
    content: (
      <p>
        You can cancel within 24 hours of paying at no cost, as long as we have not started work. After work starts, section 1
        and the{' '}
        <PolicyLink path="/refund-policy" onNavigate={onNavigate}>
          Refund Policy
        </PolicyLink>{' '}
        apply.
      </p>
    ),
  },
  {
    id: 'rescheduling',
    heading: '3. Rescheduling',
    content: (
      <p>
        You can reschedule a scoping call or testing window by giving us at least 24 hours notice. If you miss a scheduled slot
        without notice, we may need to rebook, which can extend the timeline.
      </p>
    ),
  },
  {
    id: 'cancelling-monthly-care',
    heading: '4. Cancelling Monthly Care',
    content: (
      <p>
        You can cancel Monthly Care at any time by writing to us before your next billing date. Service continues until the end
        of the month already paid for, and no further charges are made after that.
      </p>
    ),
  },
  {
    id: 'cancellation-by-meridin',
    heading: '5. Cancellation by Meridin & Co',
    content: (
      <>
        <p>We may cancel or pause a project if:</p>
        <ul className="list-disc pl-5 space-y-2.5 text-zinc-300">
          <li>we cannot get written authorization to test the systems in scope;</li>
          <li>a payment due is not received;</li>
          <li>the work would be unlawful or break our Terms &amp; Conditions;</li>
          <li>you do not respond or give access for an extended period.</li>
        </ul>
        <p>
          We will tell you in writing and refund any amount for work not delivered, as set out in the{' '}
          <PolicyLink path="/refund-policy" onNavigate={onNavigate}>
            Refund Policy
          </PolicyLink>
          .
        </p>
      </>
    ),
  },
  {
    id: 'what-happens-to-your-data',
    heading: '6. What happens to your data',
    content: (
      <p>
        When a project is cancelled, we stop work, remove any access we were given and delete or return project data, as
        described in our{' '}
        <PolicyLink path="/privacy" onNavigate={onNavigate}>
          Privacy Policy at /privacy
        </PolicyLink>
        .
      </p>
    ),
  },
  {
    id: 'contact',
    heading: '7. Contact',
    content: (
      <p>For any cancellation or refund question, use the email and phone number in the contact box.</p>
    ),
  },
];

export const PolicyPage: React.FC<PolicyPageProps> = ({ route, onNavigate }) => {
  const showToc = route === '/terms' || route === '/privacy';
  const otherPolicies = POLICY_PAGES.filter((page) => page.route !== route);

  let title = '';
  let intro: React.ReactNode = null;
  let sections: PolicySection[] = [];

  switch (route) {
    case '/terms':
      title = 'Terms & Conditions';
      intro = (
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your use of{' '}
          <a
            href="https://meridin.co.in"
            className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
          >
            https://meridin.co.in
          </a>{' '}
          (the &ldquo;Website&rdquo;) and the services provided by Meridin &amp; Co, a sole proprietorship run by Dhairya Singh
          Dhaila (&ldquo;Meridin &amp; Co&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the Website, requesting a quote,
          or paying for a service, you agree to these Terms.
        </p>
      );
      sections = buildTermsSections(onNavigate);
      break;
    case '/privacy':
      title = 'Privacy Policy';
      intro = (
        <p>
          This Privacy Policy explains how Meridin &amp; Co (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses and protects
          personal data when you visit{' '}
          <a
            href="https://meridin.co.in"
            className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
          >
            https://meridin.co.in
          </a>{' '}
          or use our services. We handle personal data in line with Indian law, including the Information Technology Act, 2000
          and the Digital Personal Data Protection Act, 2023.
        </p>
      );
      sections = buildPrivacySections();
      break;
    case '/refund-policy':
      title = 'Refund Policy';
      intro = (
        <p>
          We want you to be fully clear about when you can get your money back. This policy applies to all services sold by
          Meridin &amp; Co.
        </p>
      );
      sections = refundSections;
      break;
    case '/cancellation-policy':
      title = 'Cancellation Policy';
      sections = buildCancellationSections(onNavigate);
      break;
  }

  return (
    <div className="min-h-screen pt-32 md:pt-40 pb-20 md:pb-28 bg-black">
      <article className="max-w-[720px] mx-auto px-5 sm:px-6">
        <header className="mb-10 pb-8 border-b border-white/10">
          <h1 className="font-serif-luxury text-4xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.08] mb-4">
            {title}
          </h1>
          <p className="text-sm text-zinc-400">Last updated: {LAST_UPDATED}</p>
        </header>

        {intro && (
          <div className="mb-10 text-base text-zinc-300 leading-[1.8]">
            {intro}
          </div>
        )}

        {showToc && (
          <nav
            aria-label="On this page"
            className="mb-12 rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-7"
          >
            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-4">On this page</h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-zinc-300">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="hover:text-white underline underline-offset-4 decoration-white/15 hover:decoration-white/60 transition-colors"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="space-y-9">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 md:scroll-mt-32 border-t border-white/10 pt-7 first:border-t-0 first:pt-0"
            >
              <h2 className="font-serif-luxury text-xl sm:text-2xl text-white mb-3.5">{section.heading}</h2>
              <div className="space-y-4 text-[15px] text-zinc-300 leading-[1.8]">{section.content}</div>
            </section>
          ))}
        </div>

        <section
          aria-labelledby="policy-contact-heading"
          className="mt-14 rounded-3xl border border-[#1a1a1a] bg-[#0f0f0f] p-6 sm:p-8"
        >
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-3">Contact details</p>
          <h2 id="policy-contact-heading" className="font-serif-luxury text-2xl text-white mb-5">
            Meridin &amp; Co
          </h2>
          <dl className="space-y-3 text-sm leading-relaxed">
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Business name</dt>
              <dd className="text-zinc-200">{POLICY_CONTACT.businessName}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Proprietor</dt>
              <dd className="text-zinc-200">{POLICY_CONTACT.proprietor}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Email</dt>
              <dd className="text-zinc-200">
                <a
                  href={`mailto:${POLICY_CONTACT.email}`}
                  className="text-white underline underline-offset-4 decoration-white/30 hover:decoration-white"
                >
                  {POLICY_CONTACT.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Phone</dt>
              <dd className="text-zinc-200">{POLICY_CONTACT.phone}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Address</dt>
              <dd className="text-zinc-200">{POLICY_CONTACT.address}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4">
              <dt className="text-zinc-500 sm:w-36 shrink-0">Support hours</dt>
              <dd className="text-zinc-200">{POLICY_CONTACT.supportHours}</dd>
            </div>
          </dl>
        </section>

        <nav aria-label="Other policies" className="mt-10 pt-8 border-t border-white/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-4">Other policies</p>
          <div className="flex flex-wrap gap-3">
            {otherPolicies.map((policy) => (
              <a
                key={policy.route}
                href={policy.route}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(policy.route);
                }}
                className="inline-flex items-center justify-center px-5 py-3 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-white hover:bg-white/5 transition-colors"
              >
                {policy.title}
              </a>
            ))}
          </div>
        </nav>
      </article>
    </div>
  );
};
