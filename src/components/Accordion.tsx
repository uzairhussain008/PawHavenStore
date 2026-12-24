import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id?: string;
  question: string;
  answer: string;
}

export function Accordion({
  items,
  defaultOpenIndex = -1,
}: {
  items: AccordionItem[];
  defaultOpenIndex?: number;
}) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number>(defaultOpenIndex);

  return (
    <div className="border-t border-[#E6E1D6]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${baseId}-panel-${idx}`;
        const buttonId = `${baseId}-button-${idx}`;

        return (
          <div key={item.id || `${idx}-${item.question}`} className="border-b border-[#E6E1D6]">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="w-full min-h-[54px] py-4 flex items-center justify-between gap-4 text-left text-[#111111] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span className="font-semibold text-[17px] leading-snug">{item.question}</span>
              <span
                className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                  isOpen ? 'bg-[#FFE500] text-[#111111]' : 'bg-[#F4EEE1] text-[#111111]'
                }`}
                aria-hidden="true"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                />
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-5 pr-10 text-[16px] text-[#55585C] leading-relaxed max-w-[68ch]"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
