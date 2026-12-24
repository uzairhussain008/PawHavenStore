import { ChevronRight } from 'lucide-react';
import { Link } from '../lib/router';
import type { BreadcrumbEntry } from '../lib/seo';

export function Breadcrumbs({ items }: { items: BreadcrumbEntry[] }) {
  if (items.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-[14px] text-[#55585C]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#8A8C8F]" aria-hidden="true" />}
              {isLast ? (
                <span aria-current="page" className="text-[#111111] font-semibold">
                  {item.name}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="hover:text-[#111111] underline-offset-4 hover:underline decoration-[#FFA21A] decoration-2"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
