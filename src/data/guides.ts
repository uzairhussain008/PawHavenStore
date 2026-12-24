import type { CollectionSlug } from '../lib/types';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  warningNote?: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  intro: string;
  author: 'Pawhaven Team';
  lastUpdated: string;
  statusLabel: 'Draft for owner review';
  readTime: string;
  collectionSlug: CollectionSlug;
  relatedProductSlugs: string[];
  sections: GuideSection[];
  faq: { question: string; answer: string }[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: 'how-to-use-a-lick-mat-safely',
    title: 'How to use a lick mat safely',
    seoTitle: 'How to Use a Lick Mat Safely | Pawhaven',
    seoDescription:
      'Practical guide to dog-safe spreads, freezing, cleaning, and supervising a silicone lick mat—including why xylitol is toxic.',
    excerpt:
      'Safe spread choices, cleaning habits, freezing tips, and supervision rules for silicone feeding enrichment mats.',
    intro:
      'A silicone lick mat is a simple feeding enrichment tool: spreading soft food across textured ridges turns a quick snack into a slower, supervised activity. Good preparation and ingredient checks keep the routine safe and easy to clean.',
    author: 'Pawhaven Team',
    lastUpdated: '2026-12-24',
    statusLabel: 'Draft for owner review',
    readTime: '4 min read',
    collectionSlug: 'feeding-enrichment',
    relatedProductSlugs: ['silicone-lick-mat'],
    sections: [
      {
        heading: 'What to spread (and what to avoid)',
        paragraphs: [
          'Use small, modest portions of soft, dog-safe ingredients pressed thinly into the ridges. A thin layer takes longer to lick up without adding unnecessary extra calories.',
        ],
        bullets: [
          'Plain unsweetened pumpkin purée (not spiced pie filling)',
          'Plain yoghurt in small amounts if your dog tolerates dairy',
          'Mashed ripe banana or plain cooked sweet potato',
          'Soft wet dog food or soaked kibble mashed with water',
          'Unsalted peanut butter made strictly without xylitol',
        ],
        warningNote:
          'Important safety warning: Always read the full ingredient label on peanut butter and packaged spreads. Xylitol (sometimes listed as birch sugar) is toxic to dogs even in small amounts. Never offer spreads containing xylitol, chocolate, grapes, raisins, macadamia nuts, onions, or garlic.',
      },
      {
        heading: 'Preparing and freezing the mat',
        paragraphs: [
          'Spread food using the back of a spoon so it sits down inside the channels rather than piled on top. If you want a firmer feeding enrichment session, place the loaded mat flat on a small tray in the freezer for 1 to 2 hours.',
          'On warm summer days, a chilled mat offers a cool indoor snack, though fresh drinking water should always remain available nearby.',
        ],
      },
      {
        heading: 'Supervision rules',
        paragraphs: [
          'Always stay within sight while your dog uses a lick mat. Silicone mats are designed for licking, not chewing or biting.',
        ],
        bullets: [
          'Place the mat on a flat, smooth surface so the suction backing grips steadily.',
          'Pick up the mat as soon as your dog stops licking and begins gnawing or peeling the edge.',
          'Inspect the surface before every session and discard the mat immediately if you spot tears or missing silicone pieces.',
        ],
      },
      {
        heading: 'Cleaning after every use',
        paragraphs: [
          'Rinse the mat under warm running water straight away so dried food does not settle inside the corners. Use a soft dish brush with mild washing-up liquid, or place it flat on the top rack of your dishwasher. Allow it to air-dry fully before storing.',
        ],
      },
    ],
    faq: [
      {
        "question": "Can I put a silicone lick mat in a dishwashing cycle?",
        "answer": "Food-grade silicone mats are typically top-rack dishwasher safe. Check the specific product care table first, and rinse off thick spreads beforehand."
      },
      {
        "question": "How long should a lick mat session last?",
        "answer": "There is no single fixed duration. Keep portion sizes appropriate for your dog's daily diet and pick up the mat once the food is finished."
      },
      {
        "question": "What should I do if my dog accidentally eats food with xylitol?",
        "answer": "Contact your veterinarian or an emergency veterinary clinic immediately. Do not wait for symptoms to appear."
      }
    ],
  },
  {
    slug: 'how-to-choose-a-dog-leash',
    title: 'How to choose a dog leash',
    seoTitle: 'How to Choose a Dog Leash | Pawhaven',
    seoDescription:
      'Compare dog leash length, rope versus flat webbing, clasp hardware, and hand comfort before your next everyday walk.',
    excerpt:
      'A plain comparison of leash lengths, materials, rope versus flat webbing, and everyday hardware checks.',
    intro:
      'Most dogs only need one dependable everyday leash, yet small differences in length, diameter, and clasp weight make a noticeable difference over months of walks. Here is how to match the leash to your hands and your usual routes.',
    author: 'Pawhaven Team',
    lastUpdated: '2026-12-24',
    statusLabel: 'Draft for owner review',
    readTime: '4 min read',
    collectionSlug: 'walk-travel',
    relatedProductSlugs: ['rope-leash-set', 'walk-kit'],
    sections: [
      {
        heading: 'Choosing the right length',
        paragraphs: [
          'For everyday neighbourhood walking, 150 cm (5 ft) and 180 cm (6 ft) cover most situations without dragging on the ground or tangling easily around legs.',
        ],
        bullets: [
          '150 cm (5 ft): Well suited to busy city pavements, narrow paths, and road crossings where you want closer control.',
          '180 cm (6 ft): The standard all-round length for parks, quiet residential streets, and larger dogs that appreciate a slightly wider sniffing arc.',
          'Long training lines (5–10 m): Useful only in open, low-traffic areas where you need recall practice without letting the leash snag.',
        ],
      },
      {
        heading: 'Rope versus flat webbing',
        paragraphs: [
          'Neither construction is universally better—the best choice depends on how the handle feels in your hand and the weather where you walk.',
        ],
        bullets: [
          'Braided rope: Rounded profile spreads pressure more evenly across your palm and resists sharp creases. Slightly bulkier when stuffed in a coat pocket.',
          'Flat webbing (nylon or biothane): Lightweight, easy to coil into a small pouch, and quick to wipe down after muddy rain. Thin webbing edges can dig in if a dog lunges.',
        ],
      },
      {
        heading: 'Hardware, clasps, and width',
        paragraphs: [
          'Check the swivel clasp before the fabric. A smooth swivel prevents the leash from twisting into tight loops during active walks. Match clasp weight to your dog: small lightweight clips feel easier on tiny collars, while sturdier metal snap hooks handle larger dogs better.',
        ],
      },
      {
        heading: 'Routine safety checks',
        paragraphs: [
          'Every few weeks, run your thumb along the handle loop, stitched or whipped bindings, and spring gate. Replace any leash showing frayed fibres, loose stitching, corrosion from coastal salt air, or a clasp that hesitates to snap shut.',
        ],
      },
    ],
    faq: [
      {
        "question": "What diameter rope feels best for medium to large dogs?",
        "answer": "Around 10–12 mm feels substantial and comfortable to grip for most adult hands without being overly heavy for the dog."
      },
      {
        "question": "Should I attach a leash to a collar or a harness?",
        "answer": "Either works depending on your dog's walking habits. Dogs that pull steadily often walk more comfortably on a properly fitted harness rather than pulling against the neck."
      },
      {
        "question": "Can I tie a rope leash outside a shop?",
        "answer": "Avoid leaving a dog tied unattended. Leashes can be chewed through quickly, and unsupervised tethering creates safety risks."
      }
    ],
  },
  {
    slug: 'travelling-with-your-dog-checklist',
    title: 'Travelling with your dog: water, bowl and carry checklist',
    seoTitle: 'Travelling with Your Dog Checklist | Pawhaven',
    seoDescription:
      'A concise water, bowl, leash, and clean-up checklist for day trips, car journeys, and warm-weather walks with your dog.',
    excerpt:
      'What to pack for day trips and car journeys: hydration, leash backups, clean-up tools, and heat-aware stops.',
    intro:
      'Whether you are driving across town, heading to the coast, or spending a weekend away, a small dedicated bag keeps your dog hydrated and your car tidy without overpacking. Use this checklist before setting off.',
    author: 'Pawhaven Team',
    lastUpdated: '2026-12-24',
    statusLabel: 'Draft for owner review',
    readTime: '3 min read',
    collectionSlug: 'walk-travel',
    relatedProductSlugs: ['portable-travel-water-bottle', 'rope-leash-set', 'walk-kit', 'reusable-pet-hair-roller'],
    sections: [
      {
        heading: 'Water and bowl essentials',
        paragraphs: [
          'Do not rely on finding taps or communal bowls along your route. Fresh clean water carried from home avoids stomach upsets and keeps breaks predictable.',
        ],
        bullets: [
          'Portable travel water bottle with an integrated trough for quick roadside stops (350 ml for short trips, 550 ml for medium/large dogs).',
          'At least one sealed backup water bottle left in the car on warm days.',
          'Small microfibre cloth to dry splashes or wipe muddy paws before hopping back in.',
        ],
      },
      {
        heading: 'Leash and safety gear',
        paragraphs: [
          'Pack for the transition moments—car doors, unfamiliar car parks, and rest areas—where a secure clip matters most.',
        ],
        bullets: [
          'Primary everyday leash checked for a smooth clasp.',
          'ID tag securely attached to a collar or harness with a current phone number.',
          'Spare waste bags clipped directly to the leash D-ring.',
        ],
      },
      {
        heading: 'Comfort and clean-up for the journey',
        paragraphs: [
          'A familiar towel or seat cover protects upholstery and gives your dog a predictable spot to settle between stops. Keep a reusable pet hair roller in the glovebox or hallway cupboard so loose coat comes off fabric seats in minutes once you get home.',
        ],
      },
      {
        heading: 'Hot-weather awareness',
        paragraphs: [
          'Plan longer walks for early mornings or after sunset when pavement surfaces are cooler—especially during hot summers across southern US states. Never leave a dog inside a parked vehicle, even with windows slightly open.',
        ],
      },
    ],
    faq: [
      {
        "question": "How much water should I pack for a two-hour outing?",
        "answer": "Carry more than a single small bottle can hold. As a practical habit, bring a 550 ml travel bottle for active stops plus a spare litre bottle stored in your car or backpack during warm weather."
      },
      {
        "question": "How do I keep a travel water bottle fresh on trips?",
        "answer": "Rinse and refill with cool water daily, wash the trough and gasket with mild soap each evening, and air-dry open between trips."
      },
      {
        "question": "Do I need a separate bowl if my bottle has a trough?",
        "answer": "For short walks and quick stops, the built-in trough is enough. For overnight stays or full meals, pack a regular food and water bowl."
      }
    ],
  },
];

export const GUIDE_MAP: Record<string, GuideArticle> = GUIDES.reduce(
  (acc, guide) => {
    acc[guide.slug] = guide;
    return acc;
  },
  {} as Record<string, GuideArticle>
);
