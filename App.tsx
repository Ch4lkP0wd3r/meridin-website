import React, { useEffect, useState } from 'react';
import { ContentPage, getPageMetadata } from './components/ContentPages';
import { Footer } from './components/Footer';
import { Navigation } from './components/Navigation';

export type Page = string;

export interface Plan {
  name: string;
  price: string;
  id: string;
  billingType: 'monthly' | 'one-time';
  widgetId?: string;
}

const setMetaContent = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
};

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(() => window.location.pathname.replace(/\/+$/, '') || '/');
  const pageMeta = getPageMetadata(currentPage);

  const navigate = (page: Page) => {
    if (window.location.pathname !== page) {
      window.history.pushState(null, '', page);
    }
    setCurrentPage(page);
  };

  useEffect(() => {
    const handlePopState = () => setCurrentPage(window.location.pathname.replace(/\/+$/, '') || '/');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-revealed');
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [currentPage]);

  useEffect(() => {
    const canonicalUrl = `https://meridin.co.in${currentPage === '/' ? '/' : currentPage}`;
    document.title = pageMeta.title;
    setMetaContent('meta[name="description"]', 'name', 'description', pageMeta.description);
    setMetaContent('meta[property="og:title"]', 'property', 'og:title', pageMeta.title);
    setMetaContent('meta[property="og:description"]', 'property', 'og:description', pageMeta.description);
    setMetaContent('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaContent('meta[property="og:image"]', 'property', 'og:image', 'https://meridin.co.in/meridin-logo.png');
    setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', pageMeta.title);
    setMetaContent('meta[name="twitter:description"]', 'name', 'twitter:description', pageMeta.description);
    setMetaContent('meta[name="twitter:image"]', 'name', 'twitter:image', 'https://meridin.co.in/meridin-logo.png');
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [currentPage, pageMeta.description, pageMeta.title]);

  return (
    <div className="relative bg-[#000000] min-h-screen text-white selection:bg-white selection:text-black">
      <Navigation currentPage={currentPage} onNavigate={navigate} />
      <main>
        <ContentPage route={currentPage} onNavigate={navigate} />
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
};

export default App;
