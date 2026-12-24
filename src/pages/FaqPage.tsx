import { STORE_FAQS } from '../data/faqs';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Accordion } from '../components/Accordion';

export function FaqPage() {
  const seo = getRouteSeo('/faq');
  const categories = Array.from(new Set(STORE_FAQS.map((item) => item.category)));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-[18px] text-[#55585C] leading-relaxed">
          Plain answers covering shipping, customs duties, returns, safety, and upcoming online
          payments.
        </p>
      </header>

      <div className="space-y-10">
        {categories.map((category) => (
          <section key={category}>
            <h2 className="font-display text-[26px] font-semibold text-[#111111] mb-3">{category}</h2>
            <Accordion
              items={STORE_FAQS.filter((item) => item.category === category)}
              defaultOpenIndex={category === categories[0] ? 0 : -1}
            />
          </section>
        ))}
      </div>

      <p className="mt-12 pt-8 border-t border-[#E6E1D6] text-[15px] text-[#55585C]">
        Still have a question?{' '}
        <Link
          to="/contact"
          className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
        >
          Contact support
        </Link>{' '}
        or read our{' '}
        <Link
          to="/guides"
          className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
        >
          pet care guides
        </Link>
        .
      </p>
    </div>
  );
}
