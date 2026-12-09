import priceCatalog from './payment-catalog.json';

export interface PricePlan {
  id: string;
  name: string;
  india: string;
  international: string;
  summary: string;
  includes: string[];
  timeline: string;
  checkoutDepositPaise: number | null;
}

const formatINR = (amountPaise: number) =>
  `₹${(amountPaise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export const pricingPlans: PricePlan[] = [
  {
    id: 'scan',
    name: priceCatalog.scan.name,
    india: formatINR(priceCatalog.scan.indiaAmountPaise),
    international: priceCatalog.scan.internationalPrice,
    summary: 'A focused first look at the most common website security issues.',
    includes: ['Automated and manual checks of priority issues', 'Written report up to 5 pages'],
    timeline: '3 days',
    checkoutDepositPaise: priceCatalog.scan.checkoutDepositPaise,
  },
  {
    id: 'audit-fix',
    name: priceCatalog['audit-fix'].name,
    india: formatINR(priceCatalog['audit-fix'].indiaAmountPaise),
    international: priceCatalog['audit-fix'].internationalPrice,
    summary: 'A full website audit, practical fixes and a retest.',
    includes: ['Full audit', 'Fixes for agreed findings', 'Retest and final report'],
    timeline: '7 days',
    checkoutDepositPaise: priceCatalog['audit-fix'].checkoutDepositPaise,
  },
  {
    id: 'secure-clean-up',
    name: priceCatalog['secure-clean-up'].name,
    india: `From ${formatINR(priceCatalog['secure-clean-up'].indiaAmountPaise)}`,
    international: priceCatalog['secure-clean-up'].internationalPrice,
    summary: 'A broader engagement for sites that need security work and code clean-up.',
    includes: ['Audit and fixes', 'Code, secrets and dependency clean-up', 'Deployment hardening', '30 days of support'],
    timeline: 'Up to 30 days',
    checkoutDepositPaise: priceCatalog['secure-clean-up'].checkoutDepositPaise,
  },
  {
    id: 'monthly-care',
    name: priceCatalog['monthly-care'].name,
    india: `${formatINR(priceCatalog['monthly-care'].indiaAmountPaise)} / month`,
    international: priceCatalog['monthly-care'].internationalPrice,
    summary: 'Ongoing, clearly scoped maintenance for a website you own.',
    includes: ['Monthly rescan', 'Dependency updates', 'One fix per month', 'Alerts when a new issue appears'],
    timeline: 'Monthly',
    checkoutDepositPaise: priceCatalog['monthly-care'].checkoutDepositPaise,
  },
];

export const privacyCheckupPrice = {
  india: `${formatINR(priceCatalog['privacy-checkup'].indiaMinPaise)}–${formatINR(priceCatalog['privacy-checkup'].indiaMaxPaise)}`,
  international: priceCatalog['privacy-checkup'].internationalPrice,
};
