import { SITE_CONFIG } from '../config/site';

export interface StoreFaqItem {
  category: string;
  question: string;
  answer: string;
}

export const STORE_FAQS: StoreFaqItem[] = [
  {
    category: 'Shipping & Delivery',
    question: 'Where do Pawhaven orders ship from?',
    answer: `${SITE_CONFIG.fulfilmentSummary} We publish processing and transit ranges upfront instead of promising unrealistic express delivery.`,
  },
  {
    category: 'Shipping & Delivery',
    question: 'How long will my order take to arrive?',
    answer: `Allow ${SITE_CONFIG.processingTime} for processing, plus an estimated ${SITE_CONFIG.countries.USA.deliveryRangeLabel} transit time to the UK or USA. These windows are placeholders while carrier lanes are finalised.`,
  },
  {
    category: 'Shipping & Delivery',
    question: 'Will I have to pay customs duties or VAT?',
    answer:
      'Possibly. Import duties, VAT, or local sales/use taxes may apply depending on your destination country and parcel value. Any applicable import charges are set by local customs authorities and are typically paid by the recipient.',
  },
  {
    category: 'Payments & Checkout',
    question: 'Why can I not complete payment right now?',
    answer: `${SITE_CONFIG.paymentNotice}. We are integrating hosted checkout via ${SITE_CONFIG.paymentProviderPlanned}. Pawhaven never collects or stores card numbers directly on this site.`,
  },
  {
    category: 'Payments & Checkout',
    question: 'Do I need to create an account to order?',
    answer:
      'No. Checkout is designed as a straightforward guest flow showing your full total before you are handed to payment.',
  },
  {
    category: 'Returns & Refunds',
    question: 'What is your return window?',
    answer: `You may request a return within ${SITE_CONFIG.returnWindowDays} days of delivery. ${SITE_CONFIG.returnConditionRule}`,
  },
  {
    category: 'Returns & Refunds',
    question: 'Who pays for return shipping?',
    answer: SITE_CONFIG.returnShippingRule,
  },
  {
    category: 'Returns & Refunds',
    question: 'How long do refunds take?',
    answer: SITE_CONFIG.refundTiming,
  },
  {
    category: 'Products & Safety',
    question: 'Are the prices and product photos final?',
    answer: `${SITE_CONFIG.pricingNotice} ${SITE_CONFIG.imageryNotice}`,
  },
  {
    category: 'Products & Safety',
    question: 'Are silicone lick mats chew-proof?',
    answer:
      'No. Our lick mat is a feeding enrichment tool, not a chew toy. Always supervise your pet during use and pick the mat up once licking stops.',
  },
];
