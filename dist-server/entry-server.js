import { renderToString } from "react-dom/server";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, AlertTriangle, ArrowRight, Check, ChevronDown, ChevronRight, Info, Lock, Mail, Menu, Minus, Package, Plus, Search, ShoppingBag, Trash2, Truck, X } from "lucide-react";
// src/config/site.ts
var SITE_CONFIG = {
	/** Canonical public URL used for canonicals, sitemap.xml, robots.txt, and JSON-LD */
	SITE_URL: "https://pawhaven.pages.dev",
	/** Brand and legal entity details */
	businessName: "Pawhaven",
	legalName: "Pawhaven Pet Goods Ltd [OWNER TO CONFIRM]",
	registrationNumber: "Registration number pending [OWNER TO CONFIRM]",
	/** Customer support contact details */
	supportEmail: "support@pawhaven.example [OWNER TO CONFIRM]",
	contactFormEmailTarget: "support@pawhaven.example",
	phone: "+44 0000 000000 [OWNER TO CONFIRM]",
	businessAddress: "Street address, City, Postal code, Country [OWNER TO CONFIRM]",
	supportHours: "Monday to Friday, 9:00–17:00 GST [OWNER TO CONFIRM]",
	responseTime: "Within 1–2 business days [OWNER TO CONFIRM]",
	/** Social handles (leave empty until live accounts exist) */
	socialProfiles: [],
	/** Fulfilment and processing rules */
	processingTime: "2–4 business days [OWNER TO CONFIRM]",
	processingMinBusinessDays: 2,
	processingMaxBusinessDays: 4,
	fulfilmentSummary: "Orders ship from our partner warehouses overseas. Please allow processing time plus transit time for your destination.",
	/** Returns & refunds policy */
	returnWindowDays: 30,
	returnConditionRule: "Unused, unwashed items in their original condition and packaging within 30 days of delivery. Items showing heavy wear, pet hair, or food residue cannot be accepted unless faulty on arrival.",
	returnShippingRule: "Customers cover return shipping for change-of-mind returns. If an item arrives damaged, defective, or incorrect, Pawhaven covers replacement or return shipping [OWNER TO CONFIRM].",
	refundTiming: "Approved refunds are issued to the original payment method within 5–10 business days after we receive and inspect the return [OWNER TO CONFIRM].",
	/** Payment readiness */
	paymentStatus: "coming_soon",
	paymentProviderPlanned: "Safepay",
	paymentNotice: "Online payment coming soon",
	/** Placeholder & review flags shown transparently on the storefront */
	pricingNotice: "Placeholder prices shown until final catalogue pricing is confirmed.",
	imageryNotice: "Placeholder studio image until final product photography is uploaded.",
	guidesDraftNotice: "Draft for owner review",
	/** Policy and content update date */
	lastUpdated: "2026-12-24",
	/** Country & currency settings */
	defaultCountry: "UAE",
	countries: {
		UAE: {
			code: "UAE",
			label: "United Arab Emirates",
			shortLabel: "UAE",
			currency: "AED",
			currencySymbol: "AED ",
			locale: "en-AE",
			deliveryMinBusinessDays: 12,
			deliveryMaxBusinessDays: 20,
			deliveryRangeLabel: "12–20 business days [OWNER TO CONFIRM]",
			customsNote: "Import duties or UAE VAT may apply depending on the order value and local customs assessment.",
			shippingPlaceholder: 25,
			freeShippingThresholdPlaceholder: 250
		},
		UK: {
			code: "UK",
			label: "United Kingdom",
			shortLabel: "UK",
			currency: "GBP",
			currencySymbol: "£",
			locale: "en-GB",
			deliveryMinBusinessDays: 12,
			deliveryMaxBusinessDays: 20,
			deliveryRangeLabel: "12–20 business days [OWNER TO CONFIRM]",
			customsNote: "UK VAT or import duties may apply on delivery depending on parcel value and HMRC rules.",
			shippingPlaceholder: 5,
			freeShippingThresholdPlaceholder: 55
		},
		USA: {
			code: "USA",
			label: "United States",
			shortLabel: "USA",
			currency: "USD",
			currencySymbol: "$",
			locale: "en-US",
			deliveryMinBusinessDays: 12,
			deliveryMaxBusinessDays: 20,
			deliveryRangeLabel: "12–20 business days [OWNER TO CONFIRM]",
			customsNote: "US import duties or state sales/use taxes may apply depending on destination state and customs rules.",
			shippingPlaceholder: 6,
			freeShippingThresholdPlaceholder: 65
		}
	},
	/** Privacy & cookie policy metadata */
	dataControllerName: "Pawhaven Pet Goods Ltd [OWNER TO CONFIRM]",
	privacyEmail: "privacy@pawhaven.example [OWNER TO CONFIRM]",
	ukGdprNotice: "If you are in the United Kingdom or European Economic Area, you have the right to access, correct, erase, restrict, or request portability of your personal data, and to object to certain processing under UK GDPR and EU GDPR.",
	cookieSummary: "We use essential browser storage only (shopping cart contents and selected country/currency). We do not use advertising cookies, cross-site trackers, or third-party analytics."
};
var COUNTRY_LIST = [
	SITE_CONFIG.countries.UAE,
	SITE_CONFIG.countries.UK,
	SITE_CONFIG.countries.USA
];
function stripOwnerTag(value) {
	return value.replace(/\s*\[OWNER TO CONFIRM\]/g, "").trim();
}
function formatDeliveryEstimateLine(country) {
	const cfg = SITE_CONFIG.countries[country] ?? SITE_CONFIG.countries[SITE_CONFIG.defaultCountry];
	return `${stripOwnerTag(SITE_CONFIG.processingTime)} processing + ${stripOwnerTag(cfg.deliveryRangeLabel)} transit (placeholder estimate)`;
}
// src/lib/cart.ts
var CART_STORAGE_KEY = "pawhaven_cart_v1";
function makeCartKey(slug, variantId, bundleSummary) {
	return bundleSummary ? `${slug}::${variantId}::${bundleSummary}` : `${slug}::${variantId}`;
}
function addToCart(items, incoming) {
	const qtyToAdd = Math.max(1, Math.min(20, Math.floor(incoming.quantity || 1)));
	const key = makeCartKey(incoming.slug, incoming.variantId, incoming.bundleSummary);
	const existingIndex = items.findIndex((item) => item.key === key);
	if (existingIndex === -1) return [...items, {
		...incoming,
		key,
		quantity: qtyToAdd
	}];
	return items.map((item, idx) => idx === existingIndex ? {
		...item,
		quantity: Math.min(20, item.quantity + qtyToAdd)
	} : item);
}
function updateCartQuantity(items, key, nextQty) {
	const rounded = Math.floor(nextQty);
	if (rounded <= 0) return items.filter((item) => item.key !== key);
	const clamped = Math.min(20, rounded);
	return items.map((item) => item.key === key ? {
		...item,
		quantity: clamped
	} : item);
}
function removeFromCart(items, key) {
	return items.filter((item) => item.key !== key);
}
function getCartCount(items) {
	return items.reduce((sum, item) => sum + item.quantity, 0);
}
function getCartSubtotal(items, currency) {
	return items.reduce((sum, item) => sum + (item.prices[currency] ?? 0) * item.quantity, 0);
}
function parseStoredCart(raw) {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((item) => {
			return item && typeof item === "object" && typeof item.key === "string" && typeof item.slug === "string" && typeof item.name === "string" && typeof item.variantId === "string" && typeof item.variantLabel === "string" && typeof item.quantity === "number" && item.quantity > 0 && item.prices && typeof item.prices.AED === "number" && typeof item.prices.GBP === "number" && typeof item.prices.USD === "number";
		});
	} catch {
		return [];
	}
}
function loadStoredCart() {
	if (typeof window === "undefined") return [];
	try {
		return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
	} catch {
		return [];
	}
}
function saveStoredCart(items) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
	} catch {}
}
// src/lib/currency.ts
var COUNTRY_STORAGE_KEY = "pawhaven_country_v1";
function isValidCountryCode(value) {
	return value === "UAE" || value === "UK" || value === "USA";
}
function getCountryConfig(country) {
	return SITE_CONFIG.countries[country] ?? SITE_CONFIG.countries[SITE_CONFIG.defaultCountry];
}
function formatMoney(amount, currency) {
	const safeAmount = Number.isFinite(amount) ? amount : 0;
	const formatted = Number.isInteger(safeAmount) ? safeAmount.toLocaleString("en-US") : safeAmount.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	if (currency === "AED") return `AED ${formatted}`;
	if (currency === "GBP") return `£${formatted}`;
	return `$${formatted}`;
}
function calculateShipping(subtotal, country) {
	const cfg = getCountryConfig(country);
	if (subtotal <= 0) return {
		amount: 0,
		isFree: false,
		remainingForFree: cfg.freeShippingThresholdPlaceholder
	};
	const isFree = subtotal >= cfg.freeShippingThresholdPlaceholder;
	return {
		amount: isFree ? 0 : cfg.shippingPlaceholder,
		isFree,
		remainingForFree: isFree ? 0 : Math.max(0, cfg.freeShippingThresholdPlaceholder - subtotal)
	};
}
function loadStoredCountry() {
	if (typeof window === "undefined") return SITE_CONFIG.defaultCountry;
	try {
		const raw = window.localStorage.getItem(COUNTRY_STORAGE_KEY);
		if (isValidCountryCode(raw)) return raw;
	} catch {}
	return SITE_CONFIG.defaultCountry;
}
function saveStoredCountry(country) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(COUNTRY_STORAGE_KEY, country);
	} catch {}
}
// src/context/StoreContext.tsx
var StoreContext = createContext(null);
function StoreProvider({ children }) {
	const [items, setItems] = useState([]);
	const [country, setCountryState] = useState(SITE_CONFIG.defaultCountry);
	const [searchOpen, setSearchOpen] = useState(false);
	const [toastMessage, setToastMessage] = useState(null);
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => {
		setItems(loadStoredCart());
		setCountryState(loadStoredCountry());
		setHydrated(true);
	}, []);
	useEffect(() => {
		if (!hydrated) return;
		saveStoredCart(items);
	}, [items, hydrated]);
	useEffect(() => {
		if (!hydrated) return;
		saveStoredCountry(country);
	}, [country, hydrated]);
	useEffect(() => {
		if (!toastMessage) return;
		const timer = window.setTimeout(() => setToastMessage(null), 3200);
		return () => window.clearTimeout(timer);
	}, [toastMessage]);
	const setCountry = useCallback((next) => {
		setCountryState(next);
	}, []);
	const addToCart$1 = useCallback((incoming) => {
		setItems((prev) => addToCart(prev, incoming));
		setToastMessage(`Added ${incoming.name} to your cart`);
	}, []);
	const updateQuantity = useCallback((key, quantity) => {
		setItems((prev) => updateCartQuantity(prev, key, quantity));
	}, []);
	const removeFromCart$1 = useCallback((key) => {
		setItems((prev) => removeFromCart(prev, key));
	}, []);
	const clearCart = useCallback(() => {
		setItems([]);
	}, []);
	const dismissToast = useCallback(() => setToastMessage(null), []);
	const countryConfig = useMemo(() => getCountryConfig(country), [country]);
	const currency = countryConfig.currency;
	const cartCount = useMemo(() => getCartCount(items), [items]);
	const subtotal = useMemo(() => getCartSubtotal(items, currency), [items, currency]);
	const value = useMemo(() => ({
		items,
		cartCount,
		country,
		currency,
		countryConfig,
		subtotal,
		setCountry,
		addToCart: addToCart$1,
		updateQuantity,
		removeFromCart: removeFromCart$1,
		clearCart,
		searchOpen,
		setSearchOpen,
		toastMessage,
		dismissToast,
		hydrated
	}), [
		items,
		cartCount,
		country,
		currency,
		countryConfig,
		subtotal,
		setCountry,
		addToCart$1,
		updateQuantity,
		removeFromCart$1,
		clearCart,
		searchOpen,
		toastMessage,
		dismissToast,
		hydrated
	]);
	return /* @__PURE__ */ jsx(StoreContext.Provider, {
		value,
		children
	});
}
function useStore() {
	const ctx = useContext(StoreContext);
	if (!ctx) throw new Error("useStore must be used inside StoreProvider");
	return ctx;
}
// data/products.json
var products_default = /*#__PURE__*/ JSON.parse("[{\"slug\":\"reusable-pet-hair-roller\",\"name\":\"Reusable pet hair roller\",\"category\":\"beds-comfort\",\"status\":\"live\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":69,\"GBP\":15,\"USD\":19},\"shortBenefit\":\"Self-cleaning bristle roller that lifts pet hair from sofas, bedding, and car seats without sticky paper refills.\",\"description\":\"A manual two-way lint and fur roller designed for upholstery, throws, rugs, and pet beds. Roll back and forth along fabric in short strokes to sweep loose hair into the enclosed rear chamber, then press the release button to empty it straight into the bin.\",\"images\":[{\"src\":\"/src/assets/images/product_hair_roller_1798110381707.jpg\",\"alt\":\"Forest green and cream reusable pet hair roller standing upright on pale stone surface (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"scale-[1.12] object-center\"}],\"variants\":[{\"id\":\"hair-roller-forest\",\"label\":\"Forest Green & Cream\",\"optionType\":\"Colour\",\"inStock\":true,\"sku\":\"PH-HR-01\"},{\"id\":\"hair-roller-oat\",\"label\":\"Warm Oat\",\"optionType\":\"Colour\",\"inStock\":true,\"sku\":\"PH-HR-02\"}],\"benefits\":[\"No disposable tape sheets or batteries required\",\"Enclosed rear chamber opens with one press for quick emptying\",\"Works cleanly on woven sofas, curtains, wool blankets, and car interiors\",\"Comfortable contoured handle for longer cleaning sessions\"],\"specs\":{\"material\":\"ABS plastic body with nylon micro-bristle strips and rubber squeegee edge\",\"dimensions\":\"19 × 19 × 7 cm (7.5 × 7.5 × 2.8 in)\",\"weight\":\"175 g (6.2 oz)\",\"care\":\"Empty the chamber after use. Wipe bristles with a slightly damp cloth; do not submerge in water.\",\"included\":\"1 reusable hair roller\"},\"sizeGuide\":null,\"careAndSafety\":[\"Best suited to woven fabrics such as cotton, linen, microfiber, and plush upholstery.\",\"Do not use on wet surfaces, bare floors, leather, or directly on your pet's coat.\",\"Keep out of reach of dogs that like to chew plastic handles.\"],\"faq\":[{\"question\":\"Does this roller work directly on my dog or cat?\",\"answer\":\"No. It is made strictly for furniture, bedding, rugs, and car seats. Use a dedicated grooming brush on your pet's coat.\"},{\"question\":\"Can I wash the whole roller under the tap?\",\"answer\":\"Avoid submerging the body. Open the back lid to clear trapped fur, then wipe the bristle strip with a damp cloth and let it air-dry fully before closing.\"},{\"question\":\"Does it need replacement sticky rolls?\",\"answer\":\"No. The nylon direction strips lift hair mechanically into the collection chamber, so there are no tape refills to buy.\"}],\"relatedSlugs\":[\"plush-donut-bed\",\"silicone-lick-mat\",\"rope-leash-set\"],\"guideSlugs\":[\"travelling-with-your-dog-checklist\"],\"seoTitle\":\"Reusable Pet Hair Roller | Pawhaven\",\"seoDescription\":\"Reusable self-cleaning pet hair roller for sofas, beds, and car seats. No sticky tape refills required. Ships to UAE, UK, and USA.\"},{\"slug\":\"silicone-lick-mat\",\"name\":\"Silicone lick mat\",\"category\":\"feeding-enrichment\",\"status\":\"live\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":55,\"GBP\":12,\"USD\":15},\"shortBenefit\":\"Textured silicone mat for slow, engaging feeding enrichment using spreadable dog-safe foods.\",\"description\":\"Designed to turn snack time into a slower, hands-off feeding enrichment activity. Spread a thin layer of plain, dog-safe food across the raised geometric ridges and offer it on a flat floor or smooth tile while you stay nearby to supervise.\",\"images\":[{\"src\":\"/src/assets/images/product_lick_mat_1798110382728.jpg\",\"alt\":\"Sage green square silicone lick mat with textured concentric ridges on light travertine (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"}],\"variants\":[{\"id\":\"lick-mat-sage\",\"label\":\"Sage Green\",\"optionType\":\"Colour\",\"inStock\":true,\"sku\":\"PH-LM-01\"},{\"id\":\"lick-mat-stone\",\"label\":\"Warm Stone\",\"optionType\":\"Colour\",\"inStock\":true,\"sku\":\"PH-LM-02\"}],\"benefits\":[\"Low-profile geometric ridges encourage slower licking of soft foods\",\"Flexible silicone rinses clean easily and freezes flat for a firmer texture\",\"Suction backing helps reduce sliding on smooth tile or glass surfaces\",\"Fits neatly inside standard dishwashers on the top rack\"],\"specs\":{\"material\":\"100% food-grade BPA-free silicone\",\"dimensions\":\"20 × 20 × 0.8 cm (7.9 × 7.9 × 0.3 in)\",\"weight\":\"145 g (5.1 oz)\",\"care\":\"Rinse immediately after use, hand-wash with warm soapy water, or place on the top rack of the dishwasher. Freezer-safe.\",\"included\":\"1 textured silicone lick mat\"},\"sizeGuide\":null,\"careAndSafety\":[\"Always supervise your pet while using a lick mat. It is a feeding enrichment tool, not a chew toy.\",\"Remove the mat as soon as your pet finishes licking or begins chewing the edges. Discard immediately if torn or damaged.\",\"Double-check every spread ingredient before serving. Never use peanut butter or spreads containing xylitol (birch sugar), which is toxic to dogs.\"],\"faq\":[{\"question\":\"Can I put the lick mat in the freezer?\",\"answer\":\"Yes. Spreading a thin layer of dog-safe food and freezing for 1–2 hours makes a firmer feeding enrichment activity.\"},{\"question\":\"Which spreads are safe to use?\",\"answer\":\"Common options include plain unsweetened pumpkin purée, plain yoghurt if tolerated, mashed banana, soaked kibble, or xylitol-free peanut butter in modest portions. Always check ingredient labels carefully.\"},{\"question\":\"Is this safe for heavy chewers?\",\"answer\":\"No. Silicone lick mats are not chew toys. Supervise every session and pick up the mat as soon as your pet stops licking.\"}],\"relatedSlugs\":[\"portable-travel-water-bottle\",\"plush-donut-bed\",\"reusable-pet-hair-roller\"],\"guideSlugs\":[\"how-to-use-a-lick-mat-safely\"],\"seoTitle\":\"Silicone Lick Mat for Dogs | Pawhaven\",\"seoDescription\":\"Food-grade silicone lick mat for supervised feeding enrichment. Dishwasher and freezer safe with clear safety notes.\"},{\"slug\":\"rope-leash-set\",\"name\":\"Rope leash set\",\"category\":\"walk-travel\",\"status\":\"live\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":119,\"GBP\":26,\"USD\":32},\"shortBenefit\":\"Braided climbing-style rope leash with brushed brass clasp and matching hand-loop keeper for everyday walks.\",\"description\":\"Cut from tightly braided cotton-nylon rope that feels soft in the hand while holding its shape in dry or damp weather. Finished with whipped binding ends and a solid-feeling brushed brass swivel clasp built for daily neighbourhood walks.\",\"images\":[{\"src\":\"/src/assets/images/product_rope_leash_1798110383912.jpg\",\"alt\":\"Coiled deep forest green braided rope dog leash with antique brass swivel clasp on off-white linen (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"}],\"variants\":[{\"id\":\"rope-leash-forest-150\",\"label\":\"Forest Green · 150 cm (5 ft)\",\"optionType\":\"Colour & Length\",\"inStock\":true,\"sku\":\"PH-RL-FG150\"},{\"id\":\"rope-leash-forest-180\",\"label\":\"Forest Green · 180 cm (6 ft)\",\"optionType\":\"Colour & Length\",\"inStock\":true,\"sku\":\"PH-RL-FG180\"},{\"id\":\"rope-leash-sand-150\",\"label\":\"Warm Sand · 150 cm (5 ft)\",\"optionType\":\"Colour & Length\",\"inStock\":true,\"sku\":\"PH-RL-SD150\"}],\"benefits\":[\"Rounded braided rope distributes pressure more gently across your palm than thin webbing\",\"Swivel bolt snap rotates freely to reduce leash twisting\",\"Built-in D-ring near the handle clips waste-bag dispensers or keys\",\"Matches our portable travel water bottle as part of the Walk Kit\"],\"specs\":{\"material\":\"Cotton-nylon braided rope (12 mm diameter) with brushed brass-plated zinc alloy hardware\",\"dimensions\":\"Length: 150 cm (59 in / 5 ft) or 180 cm (71 in / 6 ft); Diameter: 1.2 cm (0.47 in)\",\"weight\":\"240 g (8.5 oz) for 150 cm version\",\"care\":\"Hand-wash in cool water with mild soap and air-dry flat away from direct heat. Avoid machine tumble-drying.\",\"included\":\"1 braided rope leash and 1 matching accessory loop\"},\"sizeGuide\":{\"heading\":\"Choosing a leash length\",\"intro\":\"Select a length based on your walking environment and dog size.\",\"rows\":[{\"option\":\"150 cm (5 ft)\",\"bestFor\":\"Busy pavements, urban crossings, closer heel control\",\"notes\":\"Balances freedom to sniff with quick reach\"},{\"option\":\"180 cm (6 ft)\",\"bestFor\":\"Parks, quiet streets, medium to large dogs\",\"notes\":\"Standard everyday walking length\"}]},\"careAndSafety\":[\"Inspect the clasp spring, whipped binding, and rope fibres before every walk. Retire the leash if you notice fraying or a sticky latch.\",\"Do not allow dogs to chew the rope handle or tie dogs unattended with this leash.\",\"Always clip to a properly fitted collar or harness and confirm the clasp gate closes cleanly.\"],\"faq\":[{\"question\":\"Is a rope leash better than a flat webbing leash?\",\"answer\":\"Neither is universally better. Rope feels rounder in the hand and handles pulling comfortably for many walkers, while flat webbing packs smaller and dries slightly faster after heavy rain. See our leash guide for a full comparison.\"},{\"question\":\"Can I rinse off sand or mud after beach walks?\",\"answer\":\"Yes. Rinse thoroughly in fresh cool water, paying attention to the swivel clasp so salt or grit does not build up, then air-dry flat.\"},{\"question\":\"Does this include a collar?\",\"answer\":\"The set includes the rope leash and a small matching hand-loop keeper with a D-ring for attaching bags or keys. A collar or harness is not included.\"}],\"relatedSlugs\":[\"walk-kit\",\"portable-travel-water-bottle\",\"reusable-pet-hair-roller\"],\"guideSlugs\":[\"how-to-choose-a-dog-leash\",\"travelling-with-your-dog-checklist\"],\"seoTitle\":\"Rope Leash Set for Dogs | Pawhaven\",\"seoDescription\":\"Braided cotton-nylon rope dog leash set with brushed brass clasp in 150 cm and 180 cm lengths. Clear sizing and care notes.\"},{\"slug\":\"portable-travel-water-bottle\",\"name\":\"Portable travel water bottle with bowl\",\"category\":\"walk-travel\",\"status\":\"live\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":79,\"GBP\":17,\"USD\":22},\"shortBenefit\":\"Leak-locking water bottle with a built-in fold-out trough bowl for cleaner hydration breaks on walks and trips.\",\"description\":\"Skip carrying a separate bulky bowl on warm days. Unlock the slide switch, hold the dispense button to fill the curved trough, and tilt upright afterwards so unused drinking water drains back into the chamber when your dog finishes.\",\"images\":[{\"src\":\"/src/assets/images/product_travel_bottle_1798110383575.jpg\",\"alt\":\"Warm sand portable dog travel water bottle with forest green lock button and curved fold-out trough bowl (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"}],\"variants\":[{\"id\":\"bottle-sand-350\",\"label\":\"Warm Sand · 350 ml\",\"optionType\":\"Colour & Size\",\"inStock\":true,\"sku\":\"PH-WB-SD350\"},{\"id\":\"bottle-sand-550\",\"label\":\"Warm Sand · 550 ml\",\"optionType\":\"Colour & Size\",\"inStock\":true,\"sku\":\"PH-WB-SD550\"},{\"id\":\"bottle-forest-550\",\"label\":\"Forest Green · 550 ml\",\"optionType\":\"Colour & Size\",\"inStock\":true,\"sku\":\"PH-WB-FG550\"}],\"benefits\":[\"One-handed slide lock and dispense button for easy use while holding a leash\",\"Curved trough fits cleanly in backpacks, car cup holders, and stroller baskets\",\"Silicone sealing ring helps prevent leaks inside a tote bag\",\"Wrist strap lets you hang the bottle free of your hands\"],\"specs\":{\"material\":\"BPA-free Tritan/ABS body with food-grade silicone sealing gasket\",\"dimensions\":\"350 ml: 21 × 7.5 cm (8.3 × 3.0 in) · 550 ml: 25 × 7.8 cm (9.8 × 3.1 in)\",\"weight\":\"195 g (6.9 oz) empty for 350 ml · 230 g (8.1 oz) empty for 550 ml\",\"care\":\"Hand-wash with warm soapy water and a bottle brush. Air-dry open. Do not fill with boiling water or place in a dishwasher.\",\"included\":\"1 travel water bottle with integrated trough and 1 wrist strap\"},\"sizeGuide\":{\"heading\":\"Bottle capacity guide\",\"intro\":\"Choose the capacity that matches your dog's size and typical walk length.\",\"rows\":[{\"option\":\"350 ml (12 fl oz)\",\"bestFor\":\"Small dogs or shorter neighbourhood walks (20–40 min)\",\"notes\":\"Compact footprint for coat pockets or small bags\"},{\"option\":\"550 ml (18.6 fl oz)\",\"bestFor\":\"Medium to large dogs, car trips, or warm climates\",\"notes\":\"Bring an extra refill bottle for long hikes\"}]},\"careAndSafety\":[\"Use clean, cool drinking water only. Do not fill with hot liquids, sugary drinks, or milk.\",\"Engage the slide lock before storing in a bag, and check the silicone ring is seated flat after washing.\",\"Always bring extra backup water on hot days or extended outdoor trips, especially in high heat such as UAE summers.\"],\"faq\":[{\"question\":\"Can I return unused water back into the bottle?\",\"answer\":\"Yes. Tilt the bottle upright while pressing the release button so clean leftover water flows back in. Refresh and wash the entire bottle daily.\"},{\"question\":\"Does it fit in a standard car cup holder?\",\"answer\":\"Yes. Both sizes have a base diameter under 8 cm (3.1 in) to fit most vehicle cup holders.\"},{\"question\":\"Is the bottle dishwasher safe?\",\"answer\":\"No. Hand-wash with warm water and mild dish soap so the seal ring and body shape stay intact.\"}],\"relatedSlugs\":[\"walk-kit\",\"rope-leash-set\",\"silicone-lick-mat\"],\"guideSlugs\":[\"travelling-with-your-dog-checklist\"],\"seoTitle\":\"Portable Dog Travel Water Bottle | Pawhaven\",\"seoDescription\":\"Leak-locking portable dog water bottle with fold-out trough bowl in 350 ml and 550 ml sizes. Built for walks and road trips.\"},{\"slug\":\"plush-donut-bed\",\"name\":\"Plush donut bed\",\"category\":\"beds-comfort\",\"status\":\"live\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":219,\"GBP\":48,\"USD\":59},\"shortBenefit\":\"Soft bouclé-textured round dog bed with raised bolstered rim for head resting and everyday lounging.\",\"description\":\"A round floor bed upholstered in warm oatmeal faux-sherpa bouclé with a padded centre cushion and softly stuffed perimeter bolster. Built for pets that like curling up inside a defined sleeping spot in living rooms or bedrooms.\",\"images\":[{\"src\":\"/src/assets/images/product_donut_bed_1798110385700.jpg\",\"alt\":\"Round plush oatmeal bouclé donut dog bed with raised padded rim on pale studio floor (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"}],\"variants\":[{\"id\":\"donut-bed-s-oatmeal\",\"label\":\"Small (60 cm) · Oatmeal\",\"optionType\":\"Size & Colour\",\"inStock\":true,\"sku\":\"PH-DB-S-OAT\"},{\"id\":\"donut-bed-m-oatmeal\",\"label\":\"Medium (80 cm) · Oatmeal\",\"optionType\":\"Size & Colour\",\"inStock\":true,\"sku\":\"PH-DB-M-OAT\"},{\"id\":\"donut-bed-l-oatmeal\",\"label\":\"Large (100 cm) · Oatmeal\",\"optionType\":\"Size & Colour\",\"inStock\":false,\"sku\":\"PH-DB-L-OAT\"}],\"benefits\":[\"Raised outer bolster gives pets a soft spot to rest their chin\",\"Neutral oatmeal bouclé texture blends quietly into living spaces\",\"Textured dot-grip base helps limit slipping on tile or wood floors\",\"Gentle machine-washable shell (follow size and care instructions below)\"],\"specs\":{\"material\":\"Polyester faux-sherpa bouclé cover with hollow-fibre polyester fill and non-slip PVC-dot underside\",\"dimensions\":\"S: 60 cm Ø (23.6 in) · M: 80 cm Ø (31.5 in) · L: 100 cm Ø (39.4 in) · Rim height: ~18 cm (7.1 in)\",\"weight\":\"S: 0.9 kg · M: 1.5 kg · L: 2.3 kg (approx.)\",\"care\":\"Spot clean or gentle cold machine wash in a laundry bag; reshape and tumble-dry low or air-dry completely before reuse. Check your washer drum capacity for Large.\",\"included\":\"1 round bolstered pet bed (ships compressed; allow 24–48 hours to loft)\"},\"sizeGuide\":{\"heading\":\"Sizing your pet's bed\",\"intro\":\"Measure your pet curled in their usual sleeping position from nose to base of tail, then allow extra margin for the bolstered rim.\",\"rows\":[{\"option\":\"Small · 60 cm (23.6 in)\",\"bestFor\":\"Inner sleep area ~38 cm (15 in). Cats and toy/small dogs\",\"notes\":\"Best if curled length is under 38 cm\"},{\"option\":\"Medium · 80 cm (31.5 in)\",\"bestFor\":\"Inner sleep area ~52 cm (20.5 in). Small to medium dogs\",\"notes\":\"Popular everyday size for terriers & spaniels\"},{\"option\":\"Large · 100 cm (39.4 in)\",\"bestFor\":\"Inner sleep area ~68 cm (26.8 in). Larger dogs that curl up\",\"notes\":\"Currently out of stock\"}]},\"careAndSafety\":[\"The bed arrives vacuum-compressed for shipping efficiency. Unpack, gently shake and pat the bolsters, and allow 24–48 hours to expand to shape.\",\"Supervise pets that tend to dig, shred, or ingest fabric stuffing. Remove and replace the bed if seams split or filling becomes exposed.\",\"Keep away from open flames, radiators, and damp outdoor areas.\"],\"faq\":[{\"question\":\"Why does the bed look flat right after opening?\",\"answer\":\"It ships compressed to reduce parcel volume. Shake out the inner cushion and bolsters by hand and leave it flat for 24–48 hours so the fibres rebound.\"},{\"question\":\"What if my dog likes to stretch out full length?\",\"answer\":\"Round bolstered beds suit pets that curl up. If your dog sleeps fully stretched out, compare the inner sleeping diameter above before choosing a size.\"},{\"question\":\"When will Large be back in stock?\",\"answer\":\"We do not publish estimated restock dates until confirmed. Please email us via the Contact page if you would like us to note your interest.\"}],\"relatedSlugs\":[\"reusable-pet-hair-roller\",\"silicone-lick-mat\",\"rope-leash-set\"],\"guideSlugs\":[\"travelling-with-your-dog-checklist\"],\"seoTitle\":\"Plush Donut Dog Bed | Pawhaven\",\"seoDescription\":\"Soft oatmeal bouclé donut bed with raised bolster rim in Small, Medium, and Large. Honest sizing guide and care instructions.\"},{\"slug\":\"walk-kit\",\"name\":\"Walk Kit\",\"category\":\"walk-travel\",\"status\":\"live\",\"isBundle\":true,\"bundleItems\":[\"rope-leash-set\",\"portable-travel-water-bottle\"],\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":175,\"GBP\":38,\"USD\":48},\"shortBenefit\":\"Pair any Rope leash set with any Portable travel water bottle in one mix-and-match bundle.\",\"description\":\"Our two daily walk staples together. Choose your preferred leash colour and length alongside your preferred water bottle colour and capacity. Bundled pricing saves compared with buying each item individually.\",\"images\":[{\"src\":\"/src/assets/images/product_rope_leash_1798110383912.jpg\",\"alt\":\"Forest green braided rope leash paired in the Pawhaven Walk Kit (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"},{\"src\":\"/src/assets/images/product_travel_bottle_1798110383575.jpg\",\"alt\":\"Warm sand portable travel water bottle paired in the Pawhaven Walk Kit (placeholder image)\",\"width\":900,\"height\":1200,\"cropClass\":\"object-center\"}],\"variants\":[{\"id\":\"walk-kit-default\",\"label\":\"Custom mix & match\",\"optionType\":\"Bundle\",\"inStock\":true,\"sku\":\"PH-WK-BUNDLE\"}],\"benefits\":[\"Mix and match your preferred leash length/colour and bottle size/colour\",\"Simple bundle price below buying the two items separately (placeholder prices)\",\"One combined checkout flow with clear care and safety notes for both pieces\",\"Easy everyday pairing for pavement walks, parks, and car journeys\"],\"specs\":{\"material\":\"Rope leash: braided cotton-nylon + brass-plated zinc alloy · Bottle: BPA-free Tritan/ABS + silicone gasket\",\"dimensions\":\"Leash: 150 or 180 cm (5 or 6 ft) · Bottle: 350 or 550 ml (12 or 18.6 fl oz)\",\"weight\":\"435–470 g combined empty (approx.)\",\"care\":\"Hand-wash both items in cool to warm soapy water and air-dry fully. Never place the bottle in a dishwasher.\",\"included\":\"1 Rope leash set + 1 Portable travel water bottle with bowl\"},\"sizeGuide\":{\"heading\":\"How to pick your Walk Kit\",\"intro\":\"Pair the leash length and bottle capacity to match your dog and route.\",\"rows\":[{\"option\":\"City walks (small dog)\",\"bestFor\":\"150 cm (5 ft) leash + 350 ml bottle\",\"notes\":\"Compact, closer pavement control\"},{\"option\":\"Everyday parks (medium/large)\",\"bestFor\":\"180 cm (6 ft) leash + 550 ml bottle\",\"notes\":\"Extra room and higher water capacity\"}]},\"careAndSafety\":[\"Inspect the leash clasp and rope fibres before each walk; discontinue use if damaged.\",\"Fill the bottle with clean, cool drinking water only and carry extra water in hot weather.\",\"Return requests for bundles require both unused items returned together in original condition unless one arrives faulty.\"],\"faq\":[{\"question\":\"Do the two items always ship together?\",\"answer\":\"They are fulfilled through our partner warehouses overseas and may arrive in one or two parcels depending on stock location. Tracking details will cover each parcel dispatched.\"},{\"question\":\"Can I mix different colours for the leash and bottle?\",\"answer\":\"Yes. Use the two selectors on this page to pick any in-stock leash option and any in-stock bottle option.\"},{\"question\":\"How are bundle returns handled?\",\"answer\":\"If you change your mind within 30 days of delivery, return both unused items together in original condition. If one item arrives faulty, contact us right away and we will resolve just that item.\"}],\"relatedSlugs\":[\"rope-leash-set\",\"portable-travel-water-bottle\",\"silicone-lick-mat\"],\"guideSlugs\":[\"how-to-choose-a-dog-leash\",\"travelling-with-your-dog-checklist\"],\"seoTitle\":\"Walk Kit Bundle — Leash & Bottle | Pawhaven\",\"seoDescription\":\"Mix and match our braided rope leash set with our portable travel water bottle in one Walk Kit bundle for UAE, UK, and USA.\"},{\"slug\":\"draft-ceramic-bowl\",\"name\":\"Draft ceramic bowl (hidden)\",\"category\":\"feeding-enrichment\",\"status\":\"hidden\",\"isBundle\":false,\"placeholderPrice\":true,\"placeholderImage\":true,\"prices\":{\"AED\":85,\"GBP\":19,\"USD\":24},\"shortBenefit\":\"Hidden sample item used to verify that only live products appear publicly, in sitemap.xml, and in JSON-LD.\",\"description\":\"This record stays hidden and must never render on the storefront, search results, sitemap, or structured data.\",\"images\":[],\"variants\":[{\"id\":\"draft-bowl-default\",\"label\":\"Default\",\"optionType\":\"Size\",\"inStock\":false,\"sku\":\"PH-DRAFT-00\"}],\"benefits\":[],\"specs\":{\"material\":\"Stoneware\",\"dimensions\":\"Pending\",\"weight\":\"Pending\",\"care\":\"Pending\",\"included\":\"Pending\"},\"sizeGuide\":null,\"careAndSafety\":[],\"faq\":[],\"relatedSlugs\":[],\"guideSlugs\":[],\"seoTitle\":\"Draft Bowl | Pawhaven\",\"seoDescription\":\"Hidden draft product — must not be published or indexed.\"}]");
// src/data/guides.ts
var GUIDES = [
	{
		slug: "how-to-use-a-lick-mat-safely",
		title: "How to use a lick mat safely",
		seoTitle: "How to Use a Lick Mat Safely | Pawhaven",
		seoDescription: "Practical guide to dog-safe spreads, freezing, cleaning, and supervising a silicone lick mat—including why xylitol is toxic.",
		excerpt: "Safe spread choices, cleaning habits, freezing tips, and supervision rules for silicone feeding enrichment mats.",
		intro: "A silicone lick mat is a simple feeding enrichment tool: spreading soft food across textured ridges turns a quick snack into a slower, supervised activity. Good preparation and ingredient checks keep the routine safe and easy to clean.",
		author: "Pawhaven Team",
		lastUpdated: "2026-12-24",
		statusLabel: "Draft for owner review",
		readTime: "4 min read",
		collectionSlug: "feeding-enrichment",
		relatedProductSlugs: ["silicone-lick-mat"],
		sections: [
			{
				heading: "What to spread (and what to avoid)",
				paragraphs: ["Use small, modest portions of soft, dog-safe ingredients pressed thinly into the ridges. A thin layer takes longer to lick up without adding unnecessary extra calories."],
				bullets: [
					"Plain unsweetened pumpkin purée (not spiced pie filling)",
					"Plain yoghurt in small amounts if your dog tolerates dairy",
					"Mashed ripe banana or plain cooked sweet potato",
					"Soft wet dog food or soaked kibble mashed with water",
					"Unsalted peanut butter made strictly without xylitol"
				],
				warningNote: "Important safety warning: Always read the full ingredient label on peanut butter and packaged spreads. Xylitol (sometimes listed as birch sugar) is toxic to dogs even in small amounts. Never offer spreads containing xylitol, chocolate, grapes, raisins, macadamia nuts, onions, or garlic."
			},
			{
				heading: "Preparing and freezing the mat",
				paragraphs: ["Spread food using the back of a spoon so it sits down inside the channels rather than piled on top. If you want a firmer feeding enrichment session, place the loaded mat flat on a small tray in the freezer for 1 to 2 hours.", "For hot climates such as UAE summers, a chilled mat offers a cool indoor snack, though fresh drinking water should always remain available nearby."]
			},
			{
				heading: "Supervision rules",
				paragraphs: ["Always stay within sight while your dog uses a lick mat. Silicone mats are designed for licking, not chewing or biting."],
				bullets: [
					"Place the mat on a flat, smooth surface so the suction backing grips steadily.",
					"Pick up the mat as soon as your dog stops licking and begins gnawing or peeling the edge.",
					"Inspect the surface before every session and discard the mat immediately if you spot tears or missing silicone pieces."
				]
			},
			{
				heading: "Cleaning after every use",
				paragraphs: ["Rinse the mat under warm running water straight away so dried food does not settle inside the corners. Use a soft dish brush with mild washing-up liquid, or place it flat on the top rack of your dishwasher. Allow it to air-dry fully before storing."]
			}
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
		]
	},
	{
		slug: "how-to-choose-a-dog-leash",
		title: "How to choose a dog leash",
		seoTitle: "How to Choose a Dog Leash | Pawhaven",
		seoDescription: "Compare dog leash length, rope versus flat webbing, clasp hardware, and hand comfort before your next everyday walk.",
		excerpt: "A plain comparison of leash lengths, materials, rope versus flat webbing, and everyday hardware checks.",
		intro: "Most dogs only need one dependable everyday leash, yet small differences in length, diameter, and clasp weight make a noticeable difference over months of walks. Here is how to match the leash to your hands and your usual routes.",
		author: "Pawhaven Team",
		lastUpdated: "2026-12-24",
		statusLabel: "Draft for owner review",
		readTime: "4 min read",
		collectionSlug: "walk-travel",
		relatedProductSlugs: ["rope-leash-set", "walk-kit"],
		sections: [
			{
				heading: "Choosing the right length",
				paragraphs: ["For everyday neighbourhood walking, 150 cm (5 ft) and 180 cm (6 ft) cover most situations without dragging on the ground or tangling easily around legs."],
				bullets: [
					"150 cm (5 ft): Well suited to busy city pavements, narrow paths, and road crossings where you want closer control.",
					"180 cm (6 ft): The standard all-round length for parks, quiet residential streets, and larger dogs that appreciate a slightly wider sniffing arc.",
					"Long training lines (5–10 m): Useful only in open, low-traffic areas where you need recall practice without letting the leash snag."
				]
			},
			{
				heading: "Rope versus flat webbing",
				paragraphs: ["Neither construction is universally better—the best choice depends on how the handle feels in your hand and the weather where you walk."],
				bullets: ["Braided rope: Rounded profile spreads pressure more evenly across your palm and resists sharp creases. Slightly bulkier when stuffed in a coat pocket.", "Flat webbing (nylon or biothane): Lightweight, easy to coil into a small pouch, and quick to wipe down after muddy rain. Thin webbing edges can dig in if a dog lunges."]
			},
			{
				heading: "Hardware, clasps, and width",
				paragraphs: ["Check the swivel clasp before the fabric. A smooth swivel prevents the leash from twisting into tight loops during active walks. Match clasp weight to your dog: small lightweight clips feel easier on tiny collars, while sturdier metal snap hooks handle larger dogs better."]
			},
			{
				heading: "Routine safety checks",
				paragraphs: ["Every few weeks, run your thumb along the handle loop, stitched or whipped bindings, and spring gate. Replace any leash showing frayed fibres, loose stitching, corrosion from coastal salt air, or a clasp that hesitates to snap shut."]
			}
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
		]
	},
	{
		slug: "travelling-with-your-dog-checklist",
		title: "Travelling with your dog: water, bowl and carry checklist",
		seoTitle: "Travelling with Your Dog Checklist | Pawhaven",
		seoDescription: "A concise water, bowl, leash, and clean-up checklist for day trips, car journeys, and warm-weather walks with your dog.",
		excerpt: "What to pack for day trips and car journeys: hydration, leash backups, clean-up tools, and heat-aware stops.",
		intro: "Whether you are driving across town, heading to the coast, or spending a weekend away, a small dedicated bag keeps your dog hydrated and your car tidy without overpacking. Use this checklist before setting off.",
		author: "Pawhaven Team",
		lastUpdated: "2026-12-24",
		statusLabel: "Draft for owner review",
		readTime: "3 min read",
		collectionSlug: "walk-travel",
		relatedProductSlugs: [
			"portable-travel-water-bottle",
			"rope-leash-set",
			"walk-kit",
			"reusable-pet-hair-roller"
		],
		sections: [
			{
				heading: "Water and bowl essentials",
				paragraphs: ["Do not rely on finding taps or communal bowls along your route. Fresh clean water carried from home avoids stomach upsets and keeps breaks predictable."],
				bullets: [
					"Portable travel water bottle with an integrated trough for quick roadside stops (350 ml for short trips, 550 ml for medium/large dogs).",
					"At least one sealed backup water bottle left in the car on warm days.",
					"Small microfibre cloth to dry splashes or wipe muddy paws before hopping back in."
				]
			},
			{
				heading: "Leash and safety gear",
				paragraphs: ["Pack for the transition moments—car doors, unfamiliar car parks, and rest areas—where a secure clip matters most."],
				bullets: [
					"Primary everyday leash checked for a smooth clasp.",
					"ID tag securely attached to a collar or harness with a current phone number.",
					"Spare waste bags clipped directly to the leash D-ring."
				]
			},
			{
				heading: "Comfort and clean-up for the journey",
				paragraphs: ["A familiar towel or seat cover protects upholstery and gives your dog a predictable spot to settle between stops. Keep a reusable pet hair roller in the glovebox or hallway cupboard so loose coat comes off fabric seats in minutes once you get home."]
			},
			{
				heading: "Hot-weather awareness",
				paragraphs: ["Plan longer walks for early mornings or after sunset when pavement surfaces are cooler—especially in hot summers in the UAE and southern US states. Never leave a dog inside a parked vehicle, even with windows slightly open."]
			}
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
		]
	}
];
GUIDES.reduce((acc, guide) => {
	acc[guide.slug] = guide;
	return acc;
}, {});
// src/data/collections.ts
var COLLECTIONS = [
	{
		slug: "feeding-enrichment",
		name: "Feeding & Enrichment",
		shortName: "Feeding & Enrichment",
		tagline: "Simple tools for slower, supervised snack time.",
		intro: "Practical feeding enrichment tools designed to slow down spreadable meals and snacks. Every item lists materials, washing notes, and supervision guidance plainly.",
		seoTitle: "Feeding & Enrichment | Pawhaven",
		seoDescription: "Shop silicone lick mats and practical feeding enrichment tools for dogs with clear care and safety instructions.",
		guideSlugs: ["how-to-use-a-lick-mat-safely"]
	},
	{
		slug: "walk-travel",
		name: "Walk & Travel",
		shortName: "Walk & Travel",
		tagline: "Durable daily leashes and cleaner hydration on the move.",
		intro: "Everyday walking gear chosen for grip, simple care, and straightforward sizing—plus our mix-and-match Walk Kit combining the rope leash set and travel water bottle.",
		seoTitle: "Walk & Travel Essentials | Pawhaven",
		seoDescription: "Braided rope leash sets, portable travel water bottles with bowls, and the mix-and-match Walk Kit bundle.",
		guideSlugs: ["how-to-choose-a-dog-leash", "travelling-with-your-dog-checklist"]
	},
	{
		slug: "beds-comfort",
		name: "Beds & Comfort",
		shortName: "Beds & Comfort",
		tagline: "Quiet resting spots and easy fabric upkeep at home.",
		intro: "Soft resting pieces paired with practical hair-removal tools so living rooms, sofas, and pet corners stay tidy without disposable refills.",
		seoTitle: "Beds & Comfort | Pawhaven",
		seoDescription: "Plush oatmeal donut beds and reusable pet hair rollers with honest dimensions and care details.",
		guideSlugs: ["travelling-with-your-dog-checklist"]
	}
];
var COLLECTION_MAP = COLLECTIONS.reduce((acc, item) => {
	acc[item.slug] = item;
	return acc;
}, {});
// src/lib/catalog.ts
var ALL_PRODUCTS = products_default;
/**
* Only products with status === "live" are ever exposed on the storefront,
* in search, in sitemap.xml, or in JSON-LD.
*/
function getLiveProducts() {
	return ALL_PRODUCTS.filter((product) => product.status === "live");
}
function getLiveProductBySlug(slug) {
	return getLiveProducts().find((product) => product.slug === slug);
}
function getLiveProductsByCollection(slug) {
	return getLiveProducts().filter((product) => product.category === slug);
}
function getRelatedProducts(product, limit = 3) {
	const live = getLiveProducts();
	const mapped = product.relatedSlugs.map((slug) => live.find((item) => item.slug === slug)).filter((item) => Boolean(item) && item.slug !== product.slug);
	if (mapped.length >= limit) return mapped.slice(0, limit);
	const fallback = live.filter((item) => item.slug !== product.slug && !mapped.some((m) => m.slug === item.slug));
	return [...mapped, ...fallback].slice(0, limit);
}
function getGuidesForProduct(product) {
	return product.guideSlugs.map((slug) => GUIDES.find((guide) => guide.slug === slug)).filter((guide) => Boolean(guide));
}
function getGuidesForCollection(slug) {
	const collection = COLLECTION_MAP[slug];
	if (!collection) return [];
	return collection.guideSlugs.map((gSlug) => GUIDES.find((guide) => guide.slug === gSlug)).filter((guide) => Boolean(guide));
}
function getCollections() {
	return COLLECTIONS;
}
function getCollectionBySlug(slug) {
	return COLLECTIONS.find((c) => c.slug === slug);
}
function getAllGuides() {
	return GUIDES;
}
function getGuideBySlug(slug) {
	return GUIDES.find((guide) => guide.slug === slug);
}
function searchCatalog(query) {
	const q = query.trim().toLowerCase();
	if (!q) return {
		products: getLiveProducts().slice(0, 4),
		guides: GUIDES.slice(0, 2)
	};
	return {
		products: getLiveProducts().filter((product) => {
			return [
				product.name,
				product.shortBenefit,
				product.description,
				product.category.replace("-", " "),
				...product.benefits
			].join(" ").toLowerCase().includes(q);
		}),
		guides: GUIDES.filter((guide) => {
			return [
				guide.title,
				guide.excerpt,
				guide.intro
			].join(" ").toLowerCase().includes(q);
		})
	};
}
// src/lib/seo.ts
var DEFAULT_OG_IMAGE = "/src/assets/images/hero_pawhaven_1798110382542.jpg";
function absoluteUrl(path) {
	const base = SITE_CONFIG.SITE_URL.replace(/\/+$/, "");
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return normalized === "/" ? `${base}/` : `${base}${normalized.replace(/\/+$/, "")}`;
}
function normalizePathname(raw) {
	const clean = raw.split("?")[0].split("#")[0] || "/";
	if (clean === "/") return "/";
	return clean.replace(/\/+$/, "") || "/";
}
function clampText(text, maxLen) {
	if (text.length <= maxLen) return text;
	return text.slice(0, maxLen - 1).trimEnd() + "…";
}
function organizationSchema() {
	const org = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: SITE_CONFIG.businessName,
		url: SITE_CONFIG.SITE_URL,
		contactPoint: {
			"@type": "ContactPoint",
			contactType: "customer support",
			email: SITE_CONFIG.contactFormEmailTarget,
			areaServed: [
				"AE",
				"GB",
				"US"
			],
			availableLanguage: "English"
		}
	};
	if (SITE_CONFIG.socialProfiles.length > 0) org.sameAs = SITE_CONFIG.socialProfiles;
	return org;
}
function websiteSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: SITE_CONFIG.businessName,
		url: SITE_CONFIG.SITE_URL,
		description: "Everyday pet care essentials for homes in the UAE, UK, and USA with clear sizing and practical guides."
	};
}
function breadcrumbSchema(items) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, idx) => ({
			"@type": "ListItem",
			position: idx + 1,
			name: item.name,
			item: absoluteUrl(item.path)
		}))
	};
}
function faqSchema(faqs) {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqs.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.answer
			}
		}))
	};
}
function getStaticIndexablePaths() {
	return [
		"/",
		...getCollections().map((c) => `/collections/${c.slug}`),
		...getLiveProducts().map((p) => `/products/${p.slug}`),
		"/guides",
		...getAllGuides().map((g) => `/guides/${g.slug}`),
		"/shipping-delivery",
		"/returns-refunds",
		"/privacy",
		"/terms",
		"/contact",
		"/about",
		"/faq"
	];
}
function getAllPrerenderPaths() {
	return [
		...getStaticIndexablePaths(),
		"/cart",
		"/checkout",
		"/order-confirmation",
		"/track-order",
		"/404"
	];
}
function getRouteSeo(rawPath) {
	const path = normalizePathname(rawPath);
	const homeCrumb = {
		name: "Home",
		path: "/"
	};
	if (path === "/") return {
		title: clampText("Pawhaven — Everyday Pet Care Essentials", 59),
		description: clampText("Thoughtful pet care essentials for homes in the UAE, UK, and USA. Honest delivery windows, 30-day returns, and practical care guides.", 154),
		canonicalPath: "/",
		canonicalUrl: absoluteUrl("/"),
		robots: "index, follow",
		ogType: "website",
		ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
		breadcrumbs: [homeCrumb],
		jsonLd: [organizationSchema(), websiteSchema()]
	};
	if (path.startsWith("/collections/")) {
		const collection = getCollectionBySlug(path.replace("/collections/", ""));
		if (collection) {
			const breadcrumbs = [homeCrumb, {
				name: collection.name,
				path: `/collections/${collection.slug}`
			}];
			return {
				title: clampText(collection.seoTitle, 59),
				description: clampText(collection.seoDescription, 154),
				canonicalPath: `/collections/${collection.slug}`,
				canonicalUrl: absoluteUrl(`/collections/${collection.slug}`),
				robots: "index, follow",
				ogType: "website",
				ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
				breadcrumbs,
				jsonLd: [organizationSchema(), breadcrumbSchema(breadcrumbs)]
			};
		}
	}
	if (path.startsWith("/products/")) {
		const product = getLiveProductBySlug(path.replace("/products/", ""));
		if (product) {
			const collection = getCollectionBySlug(product.category);
			const breadcrumbs = [
				homeCrumb,
				...collection ? [{
					name: collection.name,
					path: `/collections/${collection.slug}`
				}] : [],
				{
					name: product.name,
					path: `/products/${product.slug}`
				}
			];
			const hasInStock = product.variants.some((v) => v.inStock);
			const imageSrc = product.images[0]?.src || DEFAULT_OG_IMAGE;
			const productSchema = {
				"@context": "https://schema.org",
				"@type": "Product",
				name: product.name,
				description: product.description,
				image: product.images.map((img) => absoluteUrl(img.src)),
				sku: product.variants[0]?.sku || product.slug,
				brand: {
					"@type": "Brand",
					name: SITE_CONFIG.businessName
				},
				offers: {
					"@type": "Offer",
					url: absoluteUrl(`/products/${product.slug}`),
					priceCurrency: "USD",
					price: String(product.prices.USD),
					availability: hasInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
				}
			};
			const jsonLd = [
				organizationSchema(),
				breadcrumbSchema(breadcrumbs),
				productSchema
			];
			if (product.faq.length > 0) jsonLd.push(faqSchema(product.faq));
			return {
				title: clampText(product.seoTitle, 59),
				description: clampText(product.seoDescription, 154),
				canonicalPath: `/products/${product.slug}`,
				canonicalUrl: absoluteUrl(`/products/${product.slug}`),
				robots: "index, follow",
				ogType: "product",
				ogImage: absoluteUrl(imageSrc),
				breadcrumbs,
				jsonLd
			};
		}
	}
	if (path === "/guides") {
		const breadcrumbs = [homeCrumb, {
			name: "Guides",
			path: "/guides"
		}];
		return {
			title: clampText("Pet Care Guides | Pawhaven", 59),
			description: clampText("Practical, no-filler pet care guides covering safe lick mat use, choosing a dog leash, and travel hydration checklists.", 154),
			canonicalPath: "/guides",
			canonicalUrl: absoluteUrl("/guides"),
			robots: "index, follow",
			ogType: "website",
			ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
			breadcrumbs,
			jsonLd: [organizationSchema(), breadcrumbSchema(breadcrumbs)]
		};
	}
	if (path.startsWith("/guides/")) {
		const guide = getGuideBySlug(path.replace("/guides/", ""));
		if (guide) {
			const breadcrumbs = [
				homeCrumb,
				{
					name: "Guides",
					path: "/guides"
				},
				{
					name: guide.title,
					path: `/guides/${guide.slug}`
				}
			];
			const articleSchema = {
				"@context": "https://schema.org",
				"@type": "Article",
				headline: guide.title,
				description: guide.seoDescription,
				author: {
					"@type": "Organization",
					name: guide.author
				},
				publisher: {
					"@type": "Organization",
					name: SITE_CONFIG.businessName
				},
				datePublished: guide.lastUpdated,
				dateModified: guide.lastUpdated,
				mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`)
			};
			const jsonLd = [
				organizationSchema(),
				breadcrumbSchema(breadcrumbs),
				articleSchema
			];
			if (guide.faq.length > 0) jsonLd.push(faqSchema(guide.faq));
			return {
				title: clampText(guide.seoTitle, 59),
				description: clampText(guide.seoDescription, 154),
				canonicalPath: `/guides/${guide.slug}`,
				canonicalUrl: absoluteUrl(`/guides/${guide.slug}`),
				robots: "index, follow",
				ogType: "article",
				ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
				breadcrumbs,
				jsonLd
			};
		}
	}
	const staticPages = {
		"/shipping-delivery": {
			title: "Shipping & Delivery | Pawhaven",
			description: "Processing times, delivery ranges for UAE, UK, and USA, and honest customs duties and VAT notes.",
			crumb: "Shipping & Delivery"
		},
		"/returns-refunds": {
			title: "Returns & Refunds | Pawhaven",
			description: "30-day return window from delivery, condition rules, return shipping responsibilities, and refund timelines.",
			crumb: "Returns & Refunds"
		},
		"/privacy": {
			title: "Privacy Policy | Pawhaven",
			description: "How Pawhaven handles essential storage, customer enquiries, and your UK/EU GDPR privacy rights.",
			crumb: "Privacy Policy"
		},
		"/terms": {
			title: "Terms & Conditions | Pawhaven",
			description: "Plain-language storefront terms covering placeholder pricing, delivery windows, returns, and product safety.",
			crumb: "Terms & Conditions"
		},
		"/contact": {
			title: "Contact Pawhaven | Customer Support",
			description: "Reach Pawhaven customer support by email form with clear response expectations for UAE, UK, and USA shoppers.",
			crumb: "Contact"
		},
		"/about": {
			title: "About Pawhaven | Honest Pet Care",
			description: "The straightforward story behind Pawhaven—what we stock, how orders ship, and our plain-language promises.",
			crumb: "About"
		},
		"/faq": {
			title: "Frequently Asked Questions | Pawhaven",
			description: "Answers about shipping times, customs, returns, lick mat safety, and upcoming online payments at Pawhaven.",
			crumb: "FAQ",
			withFaq: true
		},
		"/cart": {
			title: "Your Cart | Pawhaven",
			description: "Review your selected pet care items, adjust quantities, and check estimated shipping before checkout.",
			crumb: "Cart",
			robots: "noindex, follow"
		},
		"/checkout": {
			title: "Checkout | Pawhaven",
			description: "Guest checkout preview showing your complete total before online payment opens.",
			crumb: "Checkout",
			robots: "noindex, follow"
		},
		"/order-confirmation": {
			title: "Order Confirmation | Pawhaven",
			description: "Order confirmation status for Pawhaven purchases once online payments are active.",
			crumb: "Order Confirmation",
			robots: "noindex, follow"
		},
		"/track-order": {
			title: "Track Order | Pawhaven",
			description: "Check dispatch and delivery guidance for your Pawhaven parcel.",
			crumb: "Track Order",
			robots: "noindex, follow"
		}
	};
	if (staticPages[path]) {
		const meta = staticPages[path];
		const breadcrumbs = [homeCrumb, {
			name: meta.crumb,
			path
		}];
		const jsonLd = [organizationSchema(), breadcrumbSchema(breadcrumbs)];
		if (meta.withFaq) jsonLd.push(faqSchema([{
			question: "Where do Pawhaven orders ship from?",
			answer: SITE_CONFIG.fulfilmentSummary
		}, {
			question: "What is your return window?",
			answer: `${SITE_CONFIG.returnWindowDays} days from delivery for unused items in original condition.`
		}]));
		return {
			title: clampText(meta.title, 59),
			description: clampText(meta.description, 154),
			canonicalPath: path,
			canonicalUrl: absoluteUrl(path),
			robots: meta.robots ?? "index, follow",
			ogType: "website",
			ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
			breadcrumbs,
			jsonLd
		};
	}
	return {
		title: "Page Not Found | Pawhaven",
		description: "The page you requested could not be found on Pawhaven. Browse collections or care guides instead.",
		canonicalPath: "/404",
		canonicalUrl: absoluteUrl("/404"),
		robots: "noindex, follow",
		ogType: "website",
		ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
		breadcrumbs: [homeCrumb, {
			name: "Not found",
			path: "/404"
		}],
		jsonLd: [organizationSchema()]
	};
}
// src/lib/router.tsx
function matchRoute(rawPath) {
	const path = normalizePathname(rawPath);
	if (path === "/") return {
		type: "home",
		path
	};
	if (path === "/guides") return {
		type: "guides",
		path
	};
	if (path === "/cart") return {
		type: "cart",
		path
	};
	if (path === "/checkout") return {
		type: "checkout",
		path
	};
	if (path === "/order-confirmation") return {
		type: "order-confirmation",
		path
	};
	if (path === "/track-order") return {
		type: "track-order",
		path
	};
	if (path === "/shipping-delivery") return {
		type: "shipping-delivery",
		path
	};
	if (path === "/returns-refunds") return {
		type: "returns-refunds",
		path
	};
	if (path === "/privacy") return {
		type: "privacy",
		path
	};
	if (path === "/terms") return {
		type: "terms",
		path
	};
	if (path === "/contact") return {
		type: "contact",
		path
	};
	if (path === "/about") return {
		type: "about",
		path
	};
	if (path === "/faq") return {
		type: "faq",
		path
	};
	if (path.startsWith("/collections/")) {
		const col = getCollectionBySlug(path.slice(13));
		if (col) return {
			type: "collection",
			path,
			slug: col.slug
		};
		return {
			type: "not-found",
			path
		};
	}
	if (path.startsWith("/products/")) {
		const product = getLiveProductBySlug(path.slice(10));
		if (product) return {
			type: "product",
			path,
			slug: product.slug
		};
		return {
			type: "not-found",
			path
		};
	}
	if (path.startsWith("/guides/")) {
		const guide = getGuideBySlug(path.slice(8));
		if (guide) return {
			type: "guide",
			path,
			slug: guide.slug
		};
		return {
			type: "not-found",
			path
		};
	}
	return {
		type: "not-found",
		path
	};
}
var RouterContext = createContext({
	pathname: "/",
	route: {
		type: "home",
		path: "/"
	},
	navigate: () => {}
});
function RouterProvider({ children, initialPath }) {
	const [pathname, setPathname] = useState(() => {
		if (initialPath) return normalizePathname(initialPath);
		if (typeof window !== "undefined") return normalizePathname(window.location.pathname);
		return "/";
	});
	useEffect(() => {
		if (typeof window === "undefined") return;
		const handlePop = () => {
			setPathname(normalizePathname(window.location.pathname));
		};
		window.addEventListener("popstate", handlePop);
		return () => window.removeEventListener("popstate", handlePop);
	}, []);
	const navigate = useCallback((to, options) => {
		const next = normalizePathname(to);
		if (typeof window !== "undefined") {
			if (options?.replace) window.history.replaceState(null, "", next);
			else if (next !== normalizePathname(window.location.pathname)) window.history.pushState(null, "", next);
			window.scrollTo({
				top: 0,
				behavior: "auto"
			});
		}
		setPathname(next);
	}, []);
	const route = useMemo(() => matchRoute(pathname), [pathname]);
	const value = useMemo(() => ({
		pathname,
		route,
		navigate
	}), [
		pathname,
		route,
		navigate
	]);
	return /* @__PURE__ */ jsx(RouterContext.Provider, {
		value,
		children
	});
}
function useRouter() {
	return useContext(RouterContext);
}
function Link({ to, replace, onClick, children, ...rest }) {
	const { navigate } = useRouter();
	const handleClick = (event) => {
		onClick?.(event);
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || rest.target === "_blank" || to.startsWith("http") || to.startsWith("mailto:") || to.startsWith("tel:")) return;
		event.preventDefault();
		navigate(to, { replace });
	};
	return /* @__PURE__ */ jsx("a", {
		href: to,
		onClick: handleClick,
		...rest,
		children
	});
}
// src/components/Layout.tsx
var COOKIE_ACK_KEY = "pawhaven_cookie_ack_v1";
function BrandMark() {
	return /* @__PURE__ */ jsxs("svg", {
		width: "24",
		height: "24",
		viewBox: "0 0 32 32",
		fill: "none",
		"aria-hidden": "true",
		className: "shrink-0",
		children: [
			/* @__PURE__ */ jsx("rect", {
				width: "32",
				height: "32",
				rx: "8",
				fill: "#1F5C4A"
			}),
			/* @__PURE__ */ jsx("path", {
				d: "M9.5 21.5c0-3.4 2.9-6.2 6.5-6.2s6.5 2.8 6.5 6.2v1H9.5v-1Z",
				fill: "#F7F8F5"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "11",
				cy: "12",
				r: "2.1",
				fill: "#E9B949"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "16",
				cy: "9.8",
				r: "2.1",
				fill: "#E9B949"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "21",
				cy: "12",
				r: "2.1",
				fill: "#E9B949"
			})
		]
	});
}
function SearchModal() {
	const { searchOpen, setSearchOpen, currency } = useStore();
	const [query, setQuery] = useState("");
	const inputRef = useRef(null);
	useEffect(() => {
		if (!searchOpen) {
			setQuery("");
			return;
		}
		const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
		const onKeyDown = (e) => {
			if (e.key === "Escape") setSearchOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.clearTimeout(timer);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [searchOpen, setSearchOpen]);
	if (!searchOpen) return null;
	const { products, guides } = searchCatalog(query);
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-start justify-center bg-[#1F2A26]/45 pt-16 sm:pt-24 px-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Search Pawhaven",
		onClick: (e) => {
			if (e.target === e.currentTarget) setSearchOpen(false);
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "w-full max-w-2xl bg-[#FFFFFF] rounded-2xl border border-[#DFE3DC] shadow-xl overflow-hidden",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-3 px-4 py-3 border-b border-[#DFE3DC]",
				children: [
					/* @__PURE__ */ jsx(Search, {
						className: "w-5 h-5 text-[#4C5A55] shrink-0",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ jsx("label", {
						htmlFor: "pawhaven-search-input",
						className: "sr-only",
						children: "Search products and guides"
					}),
					/* @__PURE__ */ jsx("input", {
						ref: inputRef,
						id: "pawhaven-search-input",
						type: "search",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search products or care guides…",
						className: "w-full min-h-[44px] bg-transparent text-[17px] text-[#1F2A26] placeholder:text-[#6C7A75] focus:outline-none"
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => setSearchOpen(false),
						"aria-label": "Close search",
						className: "min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#4C5A55] hover:bg-[#F7F8F5] hover:text-[#1F2A26] cursor-pointer",
						children: /* @__PURE__ */ jsx(X, {
							className: "w-5 h-5",
							"aria-hidden": "true"
						})
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "max-h-[65vh] overflow-y-auto p-5 space-y-6",
				children: products.length === 0 && guides.length === 0 ? /* @__PURE__ */ jsxs("div", {
					className: "py-8 text-center",
					children: [/* @__PURE__ */ jsxs("p", {
						className: "text-[16px] text-[#4C5A55]",
						children: [
							"No matches found for “",
							query.trim(),
							"”."
						]
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => setQuery(""),
						className: "mt-3 text-[15px] font-medium text-[#1F5C4A] underline underline-offset-4 cursor-pointer",
						children: "Clear search"
					})]
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [products.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-[13px] font-medium text-[#4C5A55] mb-3",
					children: query.trim() ? "Matching products" : "Browse products"
				}), /* @__PURE__ */ jsx("ul", {
					className: "divide-y divide-[#DFE3DC]/80",
					children: products.map((product) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
						to: `/products/${product.slug}`,
						onClick: () => setSearchOpen(false),
						className: "flex items-center justify-between gap-4 py-3 hover:text-[#1F5C4A] min-h-[48px]",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [product.images[0] && /* @__PURE__ */ jsx("img", {
								src: product.images[0].src,
								alt: "",
								width: 44,
								height: 58,
								className: "w-11 h-14 object-cover rounded-t-full rounded-b bg-[#ECEFE9] shrink-0"
							}), /* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ jsx("div", {
									className: "font-medium text-[16px] text-[#1F2A26] truncate",
									children: product.name
								}), /* @__PURE__ */ jsx("div", {
									className: "text-[14px] text-[#4C5A55] truncate",
									children: product.shortBenefit
								})]
							})]
						}), /* @__PURE__ */ jsx("span", {
							className: "text-[15px] font-medium text-[#1F2A26] tabular-nums shrink-0",
							children: formatMoney(product.prices[currency], currency)
						})]
					}) }, product.slug))
				})] }), guides.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-[13px] font-medium text-[#4C5A55] mb-3",
					children: query.trim() ? "Matching guides" : "Practical care guides"
				}), /* @__PURE__ */ jsx("ul", {
					className: "divide-y divide-[#DFE3DC]/80",
					children: guides.map((guide) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
						to: `/guides/${guide.slug}`,
						onClick: () => setSearchOpen(false),
						className: "block py-3 hover:text-[#1F5C4A] min-h-[44px]",
						children: [/* @__PURE__ */ jsx("div", {
							className: "font-medium text-[16px] text-[#1F2A26]",
							children: guide.title
						}), /* @__PURE__ */ jsx("div", {
							className: "text-[14px] text-[#4C5A55]",
							children: guide.excerpt
						})]
					}) }, guide.slug))
				})] })] })
			})]
		})
	});
}
function CookieNotice() {
	const { hydrated } = useStore();
	const [dismissed, setDismissed] = useState(true);
	useEffect(() => {
		if (!hydrated) return;
		try {
			if (!window.localStorage.getItem(COOKIE_ACK_KEY)) setDismissed(false);
		} catch {
			setDismissed(false);
		}
	}, [hydrated]);
	if (dismissed) return null;
	const accept = () => {
		try {
			window.localStorage.setItem(COOKIE_ACK_KEY, "1");
		} catch {}
		setDismissed(true);
	};
	return /* @__PURE__ */ jsx("aside", {
		"aria-label": "Essential storage notice",
		className: "mt-16 border-t border-[#DFE3DC] bg-[#EBF1EE]",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px] text-[#1F2A26]",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "leading-relaxed",
				children: [
					"We use essential browser storage only to remember your cart and country selection. No advertising or tracking cookies are used.",
					" ",
					/* @__PURE__ */ jsx(Link, {
						to: "/privacy",
						className: "text-[#1F5C4A] font-medium underline underline-offset-4",
						children: "Privacy policy"
					})
				]
			}), /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: accept,
				className: "min-h-[44px] px-5 py-2 rounded-lg bg-[#1F5C4A] text-white font-medium text-[14px] hover:bg-[#174638] transition-colors shrink-0 self-start sm:self-center cursor-pointer",
				children: "Understood"
			})]
		})
	});
}
function Layout({ children }) {
	const { cartCount, country, setCountry, setSearchOpen, toastMessage, dismissToast } = useStore();
	const { pathname } = useRouter();
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	useEffect(() => {
		setMobileMenuOpen(false);
	}, [pathname]);
	useEffect(() => {
		if (!mobileMenuOpen) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") setMobileMenuOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [mobileMenuOpen]);
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen flex flex-col bg-[#F7F8F5] text-[#1F2A26]",
		children: [
			/* @__PURE__ */ jsx("a", {
				href: "#main-content",
				className: "skip-link",
				children: "Skip to content"
			}),
			/* @__PURE__ */ jsxs("header", {
				className: "sticky top-0 z-30 bg-[#F7F8F5]/95 backdrop-blur-sm border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60px] lg:h-[72px] flex items-center justify-between gap-4",
					children: [
						/* @__PURE__ */ jsxs(Link, {
							to: "/",
							className: "inline-flex items-center gap-2.5 font-display text-[22px] font-medium tracking-[-0.02em] text-[#1F2A26] whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsx(BrandMark, {}), /* @__PURE__ */ jsx("span", { children: SITE_CONFIG.businessName })]
						}),
						/* @__PURE__ */ jsxs("nav", {
							"aria-label": "Primary",
							className: "hidden lg:flex items-center gap-6 text-[15px] font-medium text-[#4C5A55]",
							children: [COLLECTIONS.map((col) => {
								const active = pathname === `/collections/${col.slug}`;
								return /* @__PURE__ */ jsx(Link, {
									to: `/collections/${col.slug}`,
									className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${active ? "border-[#1F5C4A] text-[#1F2A26]" : "border-transparent hover:text-[#1F5C4A]"}`,
									children: col.shortName
								}, col.slug);
							}), /* @__PURE__ */ jsx(Link, {
								to: "/guides",
								className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${pathname.startsWith("/guides") ? "border-[#1F5C4A] text-[#1F2A26]" : "border-transparent hover:text-[#1F5C4A]"}`,
								children: "Guides"
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-1 sm:gap-2 shrink-0",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "hidden lg:flex items-center",
									children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "desktop-country-select",
										className: "sr-only",
										children: "Select shipping country and currency"
									}), /* @__PURE__ */ jsx("select", {
										id: "desktop-country-select",
										value: country,
										onChange: (e) => setCountry(e.target.value),
										className: "min-h-[44px] pl-3 pr-7 rounded-lg border border-[#DFE3DC] bg-[#FFFFFF] text-[14px] font-medium text-[#1F2A26] hover:border-[#1F5C4A] cursor-pointer",
										children: COUNTRY_LIST.map((c) => /* @__PURE__ */ jsxs("option", {
											value: c.code,
											children: [
												c.shortLabel,
												" · ",
												c.currency
											]
										}, c.code))
									})]
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setSearchOpen(true),
									"aria-label": "Search store",
									className: "min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#1F2A26] hover:bg-[#EBF1EE] transition-colors cursor-pointer",
									children: /* @__PURE__ */ jsx(Search, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ jsxs(Link, {
									to: "/cart",
									"aria-label": `Shopping cart with ${cartCount} item${cartCount === 1 ? "" : "s"}`,
									className: "min-w-[44px] min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg text-[#1F2A26] hover:bg-[#EBF1EE] transition-colors whitespace-nowrap shrink-0",
									children: [/* @__PURE__ */ jsx(ShoppingBag, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("span", {
										className: "text-[14px] font-semibold tabular-nums",
										"data-testid": "header-cart-count",
										children: cartCount
									})]
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setMobileMenuOpen((v) => !v),
									"aria-label": mobileMenuOpen ? "Close navigation menu" : "Open navigation menu",
									"aria-expanded": mobileMenuOpen,
									className: "lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#1F2A26] hover:bg-[#EBF1EE] transition-colors cursor-pointer",
									children: mobileMenuOpen ? /* @__PURE__ */ jsx(X, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ jsx(Menu, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								})
							]
						})
					]
				}), mobileMenuOpen && /* @__PURE__ */ jsxs("nav", {
					"aria-label": "Mobile navigation",
					className: "lg:hidden border-t border-[#DFE3DC] bg-[#FFFFFF] px-4 py-5 space-y-5 shadow-lg",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-1",
							children: [
								COLLECTIONS.map((col) => /* @__PURE__ */ jsx(Link, {
									to: `/collections/${col.slug}`,
									className: "flex items-center min-h-[44px] text-[17px] font-medium text-[#1F2A26] hover:text-[#1F5C4A]",
									children: col.name
								}, col.slug)),
								/* @__PURE__ */ jsx(Link, {
									to: "/guides",
									className: "flex items-center min-h-[44px] text-[17px] font-medium text-[#1F2A26] hover:text-[#1F5C4A]",
									children: "Guides"
								}),
								/* @__PURE__ */ jsx(Link, {
									to: "/products/walk-kit",
									className: "flex items-center min-h-[44px] text-[17px] font-medium text-[#1F5C4A]",
									children: "Walk Kit bundle"
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-4 border-t border-[#DFE3DC]",
							children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "mobile-country-select",
								className: "block text-[14px] font-medium text-[#4C5A55] mb-2",
								children: "Shipping country & currency"
							}), /* @__PURE__ */ jsx("select", {
								id: "mobile-country-select",
								value: country,
								onChange: (e) => setCountry(e.target.value),
								className: "w-full min-h-[44px] px-3 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px] font-medium text-[#1F2A26]",
								children: COUNTRY_LIST.map((c) => /* @__PURE__ */ jsxs("option", {
									value: c.code,
									children: [
										c.label,
										" (",
										c.currency,
										")"
									]
								}, c.code))
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-4 border-t border-[#DFE3DC] grid grid-cols-2 gap-y-1 text-[15px] text-[#4C5A55]",
							children: [
								/* @__PURE__ */ jsx(Link, {
									to: "/track-order",
									className: "min-h-[44px] flex items-center hover:text-[#1F5C4A]",
									children: "Track order"
								}),
								/* @__PURE__ */ jsx(Link, {
									to: "/contact",
									className: "min-h-[44px] flex items-center hover:text-[#1F5C4A]",
									children: "Contact"
								}),
								/* @__PURE__ */ jsx(Link, {
									to: "/shipping-delivery",
									className: "min-h-[44px] flex items-center hover:text-[#1F5C4A]",
									children: "Shipping & Delivery"
								}),
								/* @__PURE__ */ jsx(Link, {
									to: "/returns-refunds",
									className: "min-h-[44px] flex items-center hover:text-[#1F5C4A]",
									children: "Returns & Refunds"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsx("main", {
				id: "main-content",
				className: "flex-1",
				children
			}),
			/* @__PURE__ */ jsx(CookieNotice, {}),
			/* @__PURE__ */ jsx("footer", {
				className: "border-t border-[#DFE3DC] bg-[#FFFFFF]",
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10",
						children: [
							/* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsxs("div", {
									className: "inline-flex items-center gap-2.5 font-display text-[21px] font-medium text-[#1F2A26]",
									children: [/* @__PURE__ */ jsx(BrandMark, {}), /* @__PURE__ */ jsx("span", { children: SITE_CONFIG.businessName })]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-3 text-[15px] text-[#4C5A55] leading-relaxed max-w-xs",
									children: SITE_CONFIG.fulfilmentSummary
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-3 text-[14px] text-[#4C5A55]",
									children: [
										"Support:",
										" ",
										/* @__PURE__ */ jsx("a", {
											href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
											className: "text-[#1F5C4A] underline underline-offset-4 break-words",
											children: SITE_CONFIG.supportEmail
										})
									]
								})
							] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
								className: "font-sans text-[15px] font-semibold text-[#1F2A26] mb-3",
								children: "Shop"
							}), /* @__PURE__ */ jsxs("ul", {
								className: "space-y-1 text-[15px] text-[#4C5A55]",
								children: [
									COLLECTIONS.map((col) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: `/collections/${col.slug}`,
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: col.name
									}) }, col.slug)),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/products/walk-kit",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Walk Kit bundle"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/guides",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Care guides"
									}) })
								]
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
								className: "font-sans text-[15px] font-semibold text-[#1F2A26] mb-3",
								children: "Customer care"
							}), /* @__PURE__ */ jsxs("ul", {
								className: "space-y-1 text-[15px] text-[#4C5A55]",
								children: [
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/shipping-delivery",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Shipping & Delivery"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/returns-refunds",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Returns & Refunds"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/track-order",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Track order"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/faq",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "FAQ"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/contact",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Contact"
									}) })
								]
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
								className: "font-sans text-[15px] font-semibold text-[#1F2A26] mb-3",
								children: "About & policies"
							}), /* @__PURE__ */ jsxs("ul", {
								className: "space-y-1 text-[15px] text-[#4C5A55]",
								children: [
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
										to: "/about",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: ["About ", SITE_CONFIG.businessName]
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/privacy",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Privacy policy"
									}) }),
									/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
										to: "/terms",
										className: "inline-flex items-center min-h-[40px] hover:text-[#1F5C4A]",
										children: "Terms & conditions"
									}) })
								]
							})] })
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "mt-10 pt-6 border-t border-[#DFE3DC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[14px] text-[#4C5A55]",
						children: [/* @__PURE__ */ jsxs("p", { children: [
							"© ",
							(/* @__PURE__ */ new Date()).getFullYear(),
							" ",
							SITE_CONFIG.legalName,
							". Serving UAE, UK, and USA."
						] }), /* @__PURE__ */ jsx("p", { children: SITE_CONFIG.pricingNotice })]
					})]
				})
			}),
			/* @__PURE__ */ jsx(SearchModal, {}),
			toastMessage && /* @__PURE__ */ jsxs("div", {
				role: "status",
				"aria-live": "polite",
				className: "fixed top-[72px] lg:top-[84px] right-4 z-40 max-w-sm bg-[#1F2A26] text-[#F7F8F5] rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-4 text-[14px]",
				children: [/* @__PURE__ */ jsx("span", { children: toastMessage }), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ jsx(Link, {
						to: "/cart",
						onClick: dismissToast,
						className: "font-medium text-[#E9B949] underline underline-offset-4 whitespace-nowrap",
						children: "View cart"
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: dismissToast,
						"aria-label": "Dismiss notification",
						className: "p-1 text-[#F7F8F5]/80 hover:text-white cursor-pointer",
						children: /* @__PURE__ */ jsx(X, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})
					})]
				})]
			})
		]
	});
}
// src/components/ArchImage.tsx
function ArchImage({ src, alt, width = 900, height = 1200, aspectClass = "aspect-[3/4]", cropClass = "object-center", priority = false, showPlaceholderCaption = false, caption, className = "" }) {
	const [failed, setFailed] = useState(false);
	return /* @__PURE__ */ jsxs("figure", {
		className: `m-0 ${className}`,
		children: [/* @__PURE__ */ jsx("div", {
			className: `arch-frame relative w-full ${aspectClass} border border-[#DFE3DC]/80`,
			children: !failed && src ? /* @__PURE__ */ jsx("img", {
				src,
				alt,
				width,
				height,
				loading: priority ? "eager" : "lazy",
				decoding: priority ? "sync" : "async",
				fetchPriority: priority ? "high" : void 0,
				referrerPolicy: "no-referrer",
				onError: () => setFailed(true),
				className: `w-full h-full object-cover ${cropClass}`
			}) : /* @__PURE__ */ jsxs("div", {
				className: "w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#ECEFE9] text-[#4C5A55]",
				children: [/* @__PURE__ */ jsx(Package, {
					className: "w-8 h-8 stroke-[1.5]",
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx("span", {
					className: "text-sm font-medium",
					children: alt || "Product image unavailable"
				})]
			})
		}), (showPlaceholderCaption || caption) && /* @__PURE__ */ jsx("figcaption", {
			className: "mt-2.5 text-[13px] text-[#4C5A55] leading-snug",
			children: caption ?? "Placeholder image"
		})]
	});
}
/** Diptych arch frame for the Walk Kit bundle reusing both product photos cleanly */
function BundleArchImage({ leftSrc, leftAlt, rightSrc, rightAlt, priority = false, showPlaceholderCaption = false }) {
	const [leftFailed, setLeftFailed] = useState(false);
	const [rightFailed, setRightFailed] = useState(false);
	return /* @__PURE__ */ jsxs("figure", {
		className: "m-0",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "arch-frame relative w-full aspect-[3/4] border border-[#DFE3DC]/80 grid grid-cols-2 gap-0.5 bg-[#DFE3DC]",
			children: [/* @__PURE__ */ jsx("div", {
				className: "relative h-full w-full overflow-hidden bg-[#ECEFE9]",
				children: !leftFailed ? /* @__PURE__ */ jsx("img", {
					src: leftSrc,
					alt: leftAlt,
					width: 450,
					height: 1200,
					loading: priority ? "eager" : "lazy",
					referrerPolicy: "no-referrer",
					onError: () => setLeftFailed(true),
					className: "w-full h-full object-cover object-center"
				}) : /* @__PURE__ */ jsx("div", {
					className: "w-full h-full flex items-center justify-center text-[#4C5A55]",
					children: /* @__PURE__ */ jsx(Package, {
						className: "w-6 h-6 stroke-[1.5]",
						"aria-hidden": "true"
					})
				})
			}), /* @__PURE__ */ jsx("div", {
				className: "relative h-full w-full overflow-hidden bg-[#ECEFE9]",
				children: !rightFailed ? /* @__PURE__ */ jsx("img", {
					src: rightSrc,
					alt: rightAlt,
					width: 450,
					height: 1200,
					loading: priority ? "eager" : "lazy",
					referrerPolicy: "no-referrer",
					onError: () => setRightFailed(true),
					className: "w-full h-full object-cover object-center"
				}) : /* @__PURE__ */ jsx("div", {
					className: "w-full h-full flex items-center justify-center text-[#4C5A55]",
					children: /* @__PURE__ */ jsx(Package, {
						className: "w-6 h-6 stroke-[1.5]",
						"aria-hidden": "true"
					})
				})
			})]
		}), showPlaceholderCaption && /* @__PURE__ */ jsx("figcaption", {
			className: "mt-2.5 text-[13px] text-[#4C5A55] leading-snug",
			children: "Placeholder images · Leash & bottle bundle"
		})]
	});
}
// src/components/ProductCard.tsx
function ProductCard({ product }) {
	const { currency } = useStore();
	const collection = COLLECTION_MAP[product.category];
	const primaryImage = product.images[0];
	const secondaryImage = product.images[1];
	return /* @__PURE__ */ jsx("article", {
		className: "group flex flex-col h-full",
		children: /* @__PURE__ */ jsxs(Link, {
			to: `/products/${product.slug}`,
			className: "block focus-visible:outline-offset-4 rounded-2xl",
			children: [/* @__PURE__ */ jsx("div", {
				className: "transition-transform duration-200 ease-out group-hover:-translate-y-0.5",
				children: product.isBundle && primaryImage && secondaryImage ? /* @__PURE__ */ jsx(BundleArchImage, {
					leftSrc: primaryImage.src,
					leftAlt: primaryImage.alt,
					rightSrc: secondaryImage.src,
					rightAlt: secondaryImage.alt,
					showPlaceholderCaption: false
				}) : /* @__PURE__ */ jsx(ArchImage, {
					src: primaryImage?.src || "",
					alt: primaryImage?.alt || product.name,
					width: primaryImage?.width || 900,
					height: primaryImage?.height || 1200,
					cropClass: primaryImage?.cropClass,
					showPlaceholderCaption: false
				})
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-col flex-1",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 text-[13px] text-[#4C5A55]",
						children: [
							/* @__PURE__ */ jsx("span", { children: collection?.shortName }),
							product.isBundle && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}), /* @__PURE__ */ jsx("span", { children: "Mix & match bundle" })] }),
							product.placeholderImage && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}), /* @__PURE__ */ jsx("span", { children: "Placeholder photo" })] })
						]
					}),
					/* @__PURE__ */ jsx("h3", {
						className: "mt-1.5 font-sans text-[18px] font-semibold text-[#1F2A26] leading-snug group-hover:text-[#1F5C4A] transition-colors",
						children: product.name
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-1 text-[15px] text-[#4C5A55] leading-relaxed line-clamp-2",
						children: product.shortBenefit
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-auto pt-3 flex items-baseline justify-between gap-3 border-t border-[#DFE3DC]/70",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-[16px] font-semibold text-[#1F2A26] tabular-nums",
							children: formatMoney(product.prices[currency], currency)
						}), product.placeholderPrice && /* @__PURE__ */ jsx("span", {
							className: "text-[13px] text-[#4C5A55]",
							children: "Placeholder price"
						})]
					})
				]
			})]
		})
	});
}
// src/pages/HomePage.tsx
var HERO_IMAGE = "/src/assets/images/hero_pawhaven_1798110382542.jpg";
function HomePage() {
	const { currency, countryConfig } = useStore();
	const collections = getCollections();
	const standaloneProducts = getLiveProducts().filter((p) => !p.isBundle);
	const walkKit = getLiveProductBySlug("walk-kit");
	const guides = getAllGuides();
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-10 lg:pb-12",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-5 flex flex-col justify-center",
					children: [
						/* @__PURE__ */ jsx("h1", {
							className: "font-display text-[clamp(2.25rem,4.3vw,3.55rem)] font-medium tracking-[-0.025em] text-[#1F2A26] leading-[1.08]",
							children: "Calm, practical pet care for everyday homes"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-4 text-[18px] text-[#4C5A55] leading-relaxed max-w-[46ch]",
							children: "A small edit of feeding, walking, and home essentials for dogs and cats in the UAE, UK, and USA—with honest delivery times, clear dimensions, and zero gimmicks."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5",
							children: [/* @__PURE__ */ jsxs(Link, {
								to: "/collections/walk-travel",
								className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-[#FFFFFF] font-medium text-[16px] inline-flex items-center justify-center gap-2 hover:bg-[#174638] transition-colors",
								children: [/* @__PURE__ */ jsx("span", { children: "Shop Walk & Travel" }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})]
							}), /* @__PURE__ */ jsx(Link, {
								to: "/guides",
								className: "min-h-[48px] px-5 py-3 rounded-lg border border-[#C6CEC3] bg-transparent text-[#1F2A26] font-medium text-[16px] inline-flex items-center justify-center hover:border-[#1F5C4A] hover:text-[#1F5C4A] transition-colors",
								children: "Read care guides"
							})]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-5 text-[14px] text-[#4C5A55]",
							children: [
								"Estimated delivery to ",
								countryConfig.label,
								":",
								" ",
								formatDeliveryEstimateLine(countryConfig.code),
								"."
							]
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "lg:col-span-7",
					children: /* @__PURE__ */ jsxs("figure", {
						className: "m-0 h-full flex flex-col",
						children: [/* @__PURE__ */ jsx("div", {
							className: "w-full aspect-[16/10] lg:aspect-auto lg:h-[430px] rounded-2xl overflow-hidden border border-[#DFE3DC] bg-[#ECEFE9]",
							children: /* @__PURE__ */ jsx("img", {
								src: HERO_IMAGE,
								alt: "Golden-coated dog resting calmly on a woven rug in a sunlit entryway beside a green rope leash and ceramic bowl (placeholder image)",
								width: 1408,
								height: 792,
								loading: "eager",
								fetchPriority: "high",
								referrerPolicy: "no-referrer",
								className: "w-full h-full object-cover object-center"
							})
						}), /* @__PURE__ */ jsx("figcaption", {
							className: "mt-2.5 text-[13px] text-[#4C5A55]",
							children: "Placeholder editorial image · Final product photography in progress"
						})]
					})
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			"aria-label": "Store commitments",
			className: "border-y border-[#DFE3DC] bg-[#FFFFFF]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-sans text-[16px] font-semibold text-[#1F2A26]",
						children: "Honest shipping timelines"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-1.5 text-[15px] text-[#4C5A55] leading-relaxed",
						children: [SITE_CONFIG.fulfilmentSummary, " No fake express promises."]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h2", {
						className: "font-sans text-[16px] font-semibold text-[#1F2A26]",
						children: [SITE_CONFIG.returnWindowDays, "-day return window"]
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-1.5 text-[15px] text-[#4C5A55] leading-relaxed",
						children: [
							"Unused items in original condition can be returned within",
							" ",
							SITE_CONFIG.returnWindowDays,
							" days of delivery."
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-sans text-[16px] font-semibold text-[#1F2A26]",
						children: "Plain product information"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-1.5 text-[15px] text-[#4C5A55] leading-relaxed",
						children: "Dimensions in cm and inches, washing notes, and supervision guidance on every item."
					})] })
				]
			})
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[32px] sm:text-[38px] font-medium text-[#1F2A26]",
					children: "Core essentials"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-[17px] text-[#4C5A55] max-w-[54ch]",
					children: "Five individual staples chosen for everyday routines, across three focused collections."
				})] }), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium",
					children: collections.map((col) => /* @__PURE__ */ jsx(Link, {
						to: `/collections/${col.slug}`,
						className: "text-[#1F5C4A] hover:underline underline-offset-4 whitespace-nowrap",
						children: col.shortName
					}, col.slug))
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12",
				children: [standaloneProducts.map((product) => /* @__PURE__ */ jsx(ProductCard, { product }, product.slug)), walkKit && /* @__PURE__ */ jsx(ProductCard, { product: walkKit })]
			})]
		}),
		walkKit && walkKit.images[0] && walkKit.images[1] && /* @__PURE__ */ jsx("section", {
			className: "bg-[#EBF1EE]/70 border-y border-[#DFE3DC]",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center",
					children: [/* @__PURE__ */ jsx("div", {
						className: "lg:col-span-5 max-w-md mx-auto lg:mx-0 w-full",
						children: /* @__PURE__ */ jsx(BundleArchImage, {
							leftSrc: walkKit.images[0].src,
							leftAlt: walkKit.images[0].alt,
							rightSrc: walkKit.images[1].src,
							rightAlt: walkKit.images[1].alt,
							showPlaceholderCaption: true
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "text-[14px] font-medium text-[#1F5C4A]",
								children: "Bundle pairing"
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "mt-2 font-display text-[32px] sm:text-[40px] font-medium text-[#1F2A26]",
								children: "Build your Walk Kit"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-4 text-[17px] text-[#4C5A55] leading-relaxed max-w-[54ch]",
								children: "Combine our braided rope leash set with our portable travel water bottle in the colours and sizes that suit your dog. One simple bundle price, with mix-and-match selection on the product page."
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "mt-4 text-[20px] font-semibold text-[#1F2A26] tabular-nums",
								children: [
									formatMoney(walkKit.prices[currency], currency),
									" ",
									/* @__PURE__ */ jsx("span", {
										className: "text-[14px] font-normal text-[#4C5A55]",
										children: "· Placeholder bundle price"
									})
								]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "mt-7",
								children: /* @__PURE__ */ jsxs(Link, {
									to: "/products/walk-kit",
									className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-medium text-[16px] inline-flex items-center gap-2 hover:bg-[#174638] transition-colors",
									children: [/* @__PURE__ */ jsx("span", { children: "Configure Walk Kit" }), /* @__PURE__ */ jsx(ArrowRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})]
								})
							})
						]
					})]
				})
			})
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[32px] sm:text-[38px] font-medium text-[#1F2A26]",
					children: "Practical care guides"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-[17px] text-[#4C5A55] max-w-[54ch]",
					children: "Short, useful reading on safe feeding enrichment, choosing a leash, and packing for walks—marked draft for owner review."
				})] }), /* @__PURE__ */ jsx(Link, {
					to: "/guides",
					className: "text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 whitespace-nowrap",
					children: "View all guides"
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#DFE3DC] pt-8",
				children: guides.map((guide) => /* @__PURE__ */ jsxs("article", {
					className: "flex flex-col h-full",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "text-[13px] text-[#4C5A55] flex items-center gap-2",
							children: [
								/* @__PURE__ */ jsx("span", { children: guide.readTime }),
								/* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ jsx("span", { children: guide.statusLabel })
							]
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "mt-2 font-display text-[23px] font-medium text-[#1F2A26] leading-snug",
							children: /* @__PURE__ */ jsx(Link, {
								to: `/guides/${guide.slug}`,
								className: "hover:text-[#1F5C4A] transition-colors",
								children: guide.title
							})
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2.5 text-[15px] text-[#4C5A55] leading-relaxed flex-1",
							children: guide.excerpt
						}),
						/* @__PURE__ */ jsxs(Link, {
							to: `/guides/${guide.slug}`,
							className: "mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 min-h-[44px]",
							children: [/* @__PURE__ */ jsx("span", { children: "Read guide" }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})]
						})
					]
				}, guide.slug))
			})]
		})
	] });
}
// src/components/Breadcrumbs.tsx
function Breadcrumbs({ items }) {
	if (items.length <= 1) return null;
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		className: "mb-6",
		children: /* @__PURE__ */ jsx("ol", {
			className: "flex flex-wrap items-center gap-1.5 text-[14px] text-[#4C5A55]",
			children: items.map((item, idx) => {
				const isLast = idx === items.length - 1;
				return /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-1.5",
					children: [idx > 0 && /* @__PURE__ */ jsx(ChevronRight, {
						className: "w-3.5 h-3.5 text-[#87948F]",
						"aria-hidden": "true"
					}), isLast ? /* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						className: "text-[#1F2A26] font-medium",
						children: item.name
					}) : /* @__PURE__ */ jsx(Link, {
						to: item.path,
						className: "hover:text-[#1F5C4A] underline-offset-4 hover:underline",
						children: item.name
					})]
				}, item.path);
			})
		})
	});
}
// src/pages/NotFoundPage.tsx
function NotFoundPage() {
	const collections = getCollections();
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-[14px] font-medium text-[#4C5A55]",
				children: "Error 404"
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "mt-2 font-display text-[38px] sm:text-[48px] font-medium text-[#1F2A26]",
				children: "Page not found"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-4 text-[17px] text-[#4C5A55] leading-relaxed max-w-lg mx-auto",
				children: "The link you followed may have moved or no longer exists. Head back to the storefront or browse one of our collections below."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 flex flex-wrap justify-center gap-3",
				children: [
					/* @__PURE__ */ jsx(Link, {
						to: "/",
						className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-medium text-[15px] inline-flex items-center hover:bg-[#174638]",
						children: "Back to home"
					}),
					collections.map((col) => /* @__PURE__ */ jsx(Link, {
						to: `/collections/${col.slug}`,
						className: "min-h-[48px] px-4 py-3 rounded-lg border border-[#C6CEC3] bg-[#FFFFFF] text-[#1F2A26] font-medium text-[15px] inline-flex items-center hover:border-[#1F5C4A]",
						children: col.shortName
					}, col.slug)),
					/* @__PURE__ */ jsx(Link, {
						to: "/guides",
						className: "min-h-[48px] px-4 py-3 rounded-lg border border-[#C6CEC3] bg-[#FFFFFF] text-[#1F2A26] font-medium text-[15px] inline-flex items-center hover:border-[#1F5C4A]",
						children: "Care guides"
					})
				]
			})
		]
	});
}
// src/pages/CollectionPage.tsx
function CollectionPage({ slug }) {
	const collection = getCollectionBySlug(slug);
	if (!collection) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const products = getLiveProductsByCollection(slug);
	const guides = getGuidesForCollection(slug);
	const otherCollections = getCollections().filter((c) => c.slug !== slug);
	const seo = getRouteSeo(`/collections/${slug}`);
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "max-w-3xl mb-12",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[46px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: collection.name
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-[18px] text-[#4C5A55] leading-relaxed",
					children: collection.intro
				})]
			}),
			products.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-10 text-center",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-[17px] text-[#4C5A55]",
					children: "No live products are currently published in this collection."
				}), /* @__PURE__ */ jsx(Link, {
					to: "/",
					className: "mt-4 inline-flex items-center min-h-[44px] text-[#1F5C4A] font-medium underline underline-offset-4",
					children: "Return to storefront"
				})]
			}) : /* @__PURE__ */ jsx("section", {
				"aria-label": `${collection.name} products`,
				children: /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12",
					children: products.map((product) => /* @__PURE__ */ jsx(ProductCard, { product }, product.slug))
				})
			}),
			guides.length > 0 && /* @__PURE__ */ jsxs("section", {
				className: "mt-16 pt-12 border-t border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[28px] font-medium text-[#1F2A26] mb-6",
					children: "Related care guides"
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-6",
					children: guides.map((guide) => /* @__PURE__ */ jsxs("article", {
						className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 flex flex-col",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "text-[13px] text-[#4C5A55] flex items-center gap-2",
								children: [
									/* @__PURE__ */ jsx("span", { children: guide.readTime }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", { children: guide.statusLabel })
								]
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "mt-2 font-display text-[22px] font-medium text-[#1F2A26]",
								children: /* @__PURE__ */ jsx(Link, {
									to: `/guides/${guide.slug}`,
									className: "hover:text-[#1F5C4A]",
									children: guide.title
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-2 text-[15px] text-[#4C5A55] flex-1",
								children: guide.excerpt
							}),
							/* @__PURE__ */ jsxs(Link, {
								to: `/guides/${guide.slug}`,
								className: "mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 min-h-[44px]",
								children: [/* @__PURE__ */ jsx("span", { children: "Read article" }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})]
							})
						]
					}, guide.slug))
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-16 pt-10 border-t border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-sans text-[15px] font-semibold text-[#1F2A26] mb-4",
					children: "Browse other collections"
				}), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-3",
					children: otherCollections.map((col) => /* @__PURE__ */ jsx(Link, {
						to: `/collections/${col.slug}`,
						className: "min-h-[44px] px-4 py-2 rounded-lg border border-[#C6CEC3] bg-[#FFFFFF] text-[15px] font-medium text-[#1F2A26] hover:border-[#1F5C4A] hover:text-[#1F5C4A] inline-flex items-center transition-colors",
						children: col.name
					}, col.slug))
				})]
			})
		]
	});
}
// src/components/Accordion.tsx
function Accordion({ items, defaultOpenIndex = -1 }) {
	const baseId = useId();
	const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
	return /* @__PURE__ */ jsx("div", {
		className: "border-t border-[#DFE3DC]",
		children: items.map((item, idx) => {
			const isOpen = openIndex === idx;
			const panelId = `${baseId}-panel-${idx}`;
			const buttonId = `${baseId}-button-${idx}`;
			return /* @__PURE__ */ jsxs("div", {
				className: "border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsxs("button", {
					id: buttonId,
					type: "button",
					"aria-expanded": isOpen,
					"aria-controls": panelId,
					onClick: () => setOpenIndex(isOpen ? -1 : idx),
					className: "w-full min-h-[52px] py-4 flex items-center justify-between gap-4 text-left text-[#1F2A26] hover:text-[#1F5C4A] transition-colors cursor-pointer",
					children: [/* @__PURE__ */ jsx("span", {
						className: "font-medium text-[17px] leading-snug",
						children: item.question
					}), /* @__PURE__ */ jsx(ChevronDown, {
						className: `w-5 h-5 shrink-0 text-[#4C5A55] transition-transform duration-150 ${isOpen ? "rotate-180 text-[#1F5C4A]" : ""}`,
						"aria-hidden": "true"
					})]
				}), /* @__PURE__ */ jsx("div", {
					id: panelId,
					role: "region",
					"aria-labelledby": buttonId,
					hidden: !isOpen,
					className: "pb-5 pr-8 text-[16px] text-[#4C5A55] leading-relaxed max-w-[68ch]",
					children: item.answer
				})]
			}, item.id || `${idx}-${item.question}`);
		})
	});
}
// src/pages/ProductPage.tsx
function ProductPage({ slug }) {
	const product = getLiveProductBySlug(slug);
	const { currency, countryConfig, addToCart } = useStore();
	const leashProduct = useMemo(() => getLiveProductBySlug("rope-leash-set"), []);
	const bottleProduct = useMemo(() => getLiveProductBySlug("portable-travel-water-bottle"), []);
	const [selectedVariantId, setSelectedVariantId] = useState("");
	const [bundleLeashId, setBundleLeashId] = useState("");
	const [bundleBottleId, setBundleBottleId] = useState("");
	const [addedFeedback, setAddedFeedback] = useState(false);
	useEffect(() => {
		if (!product) return;
		const firstInStock = product.variants.find((v) => v.inStock) || product.variants[0];
		setSelectedVariantId(firstInStock?.id || "");
		if (product.isBundle) {
			const firstLeash = leashProduct?.variants.find((v) => v.inStock);
			const firstBottle = bottleProduct?.variants.find((v) => v.inStock);
			setBundleLeashId(firstLeash?.id || "");
			setBundleBottleId(firstBottle?.id || "");
		}
		setAddedFeedback(false);
	}, [
		product,
		leashProduct,
		bottleProduct
	]);
	if (!product) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const seo = getRouteSeo(`/products/${product.slug}`);
	const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
	const selectedLeash = leashProduct?.variants.find((v) => v.id === bundleLeashId);
	const selectedBottle = bottleProduct?.variants.find((v) => v.id === bundleBottleId);
	const canPurchase = product.isBundle ? Boolean(selectedLeash?.inStock && selectedBottle?.inStock) : Boolean(selectedVariant?.inStock);
	const relatedProducts = getRelatedProducts(product, 3);
	const relatedGuides = getGuidesForProduct(product);
	const bundleSavings = useMemo(() => {
		if (!product.isBundle || !leashProduct || !bottleProduct) return 0;
		const separateTotal = leashProduct.prices[currency] + bottleProduct.prices[currency];
		return Math.max(0, separateTotal - product.prices[currency]);
	}, [
		product,
		leashProduct,
		bottleProduct,
		currency
	]);
	const handleAdd = () => {
		if (!canPurchase || !selectedVariant) return;
		if (product.isBundle && selectedLeash && selectedBottle) addToCart({
			slug: product.slug,
			name: product.name,
			variantId: selectedVariant.id,
			variantLabel: "Walk Kit bundle",
			bundleSummary: `Leash: ${selectedLeash.label} + Bottle: ${selectedBottle.label}`,
			image: product.images[0]?.src || "",
			imageAlt: product.images[0]?.alt || product.name,
			quantity: 1,
			prices: product.prices
		});
		else addToCart({
			slug: product.slug,
			name: product.name,
			variantId: selectedVariant.id,
			variantLabel: selectedVariant.label,
			image: product.images[0]?.src || "",
			imageAlt: product.images[0]?.alt || product.name,
			quantity: 1,
			prices: product.prices
		});
		setAddedFeedback(true);
		window.setTimeout(() => setAddedFeedback(false), 1800);
	};
	const shippingAccordionItems = [{
		question: `Shipping to ${countryConfig.label}`,
		answer: `${SITE_CONFIG.fulfilmentSummary} Processing time: ${SITE_CONFIG.processingTime}. Estimated transit: ${countryConfig.deliveryRangeLabel}. ${countryConfig.customsNote}`
	}, {
		question: `${SITE_CONFIG.returnWindowDays}-day returns & refunds`,
		answer: `${SITE_CONFIG.returnConditionRule} ${SITE_CONFIG.returnShippingRule} ${SITE_CONFIG.refundTiming}`
	}];
	const hasSafetyWarning = product.slug === "silicone-lick-mat";
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:py-12",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start",
				children: [/* @__PURE__ */ jsx("div", {
					className: "lg:col-span-6 lg:sticky lg:top-[96px]",
					children: product.isBundle && product.images[0] && product.images[1] ? /* @__PURE__ */ jsx(BundleArchImage, {
						leftSrc: product.images[0].src,
						leftAlt: product.images[0].alt,
						rightSrc: product.images[1].src,
						rightAlt: product.images[1].alt,
						priority: true,
						showPlaceholderCaption: true
					}) : /* @__PURE__ */ jsx(ArchImage, {
						src: product.images[0]?.src || "",
						alt: product.images[0]?.alt || product.name,
						width: product.images[0]?.width || 900,
						height: product.images[0]?.height || 1200,
						cropClass: product.images[0]?.cropClass,
						priority: true,
						showPlaceholderCaption: product.placeholderImage,
						caption: product.placeholderImage ? "Placeholder image — final product photography will replace this image before launch." : void 0
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-6",
					children: [
						/* @__PURE__ */ jsx("h1", {
							className: "font-display text-[34px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26] leading-tight",
							children: product.name
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "text-[26px] font-semibold text-[#1F2A26] tabular-nums",
									children: formatMoney(product.prices[currency], currency)
								}),
								product.placeholderPrice && /* @__PURE__ */ jsx("span", {
									className: "text-[14px] text-[#4C5A55]",
									children: "Placeholder price"
								}),
								product.isBundle && bundleSavings > 0 && /* @__PURE__ */ jsxs("span", {
									className: "text-[14px] font-medium text-[#1F5C4A]",
									children: [
										"Save ",
										formatMoney(bundleSavings, currency),
										" vs separate items"
									]
								})
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-4 text-[18px] text-[#4C5A55] leading-relaxed",
							children: product.shortBenefit
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-7 pt-6 border-t border-[#DFE3DC]",
							children: [
								product.isBundle && leashProduct && bottleProduct ? /* @__PURE__ */ jsxs("div", {
									className: "space-y-5",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "bundle-leash-select",
										className: "block text-[15px] font-semibold text-[#1F2A26] mb-2",
										children: "1. Choose rope leash set"
									}), /* @__PURE__ */ jsx("select", {
										id: "bundle-leash-select",
										value: bundleLeashId,
										onChange: (e) => setBundleLeashId(e.target.value),
										className: "w-full min-h-[48px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#FFFFFF] text-[16px] text-[#1F2A26]",
										children: leashProduct.variants.map((v) => /* @__PURE__ */ jsxs("option", {
											value: v.id,
											disabled: !v.inStock,
											children: [v.label, !v.inStock ? " — Out of stock" : ""]
										}, v.id))
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "bundle-bottle-select",
										className: "block text-[15px] font-semibold text-[#1F2A26] mb-2",
										children: "2. Choose travel water bottle"
									}), /* @__PURE__ */ jsx("select", {
										id: "bundle-bottle-select",
										value: bundleBottleId,
										onChange: (e) => setBundleBottleId(e.target.value),
										className: "w-full min-h-[48px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#FFFFFF] text-[16px] text-[#1F2A26]",
										children: bottleProduct.variants.map((v) => /* @__PURE__ */ jsxs("option", {
											value: v.id,
											disabled: !v.inStock,
											children: [v.label, !v.inStock ? " — Out of stock" : ""]
										}, v.id))
									})] })]
								}) : /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
									className: "text-[15px] font-semibold text-[#1F2A26] mb-3",
									children: [
										product.variants[0]?.optionType || "Option",
										":",
										" ",
										/* @__PURE__ */ jsx("span", {
											className: "font-normal text-[#4C5A55]",
											children: selectedVariant?.label
										})
									]
								}), /* @__PURE__ */ jsx("div", {
									className: "flex flex-wrap gap-2.5",
									role: "radiogroup",
									"aria-label": "Product options",
									children: product.variants.map((variant) => {
										const isSelected = variant.id === selectedVariant?.id;
										return /* @__PURE__ */ jsxs("button", {
											type: "button",
											role: "radio",
											"aria-checked": isSelected,
											onClick: () => setSelectedVariantId(variant.id),
											className: `min-h-[44px] px-4 py-2 rounded-lg border text-[15px] font-medium transition-colors cursor-pointer ${isSelected ? "border-[#1F5C4A] bg-[#EBF1EE] text-[#1F2A26]" : "border-[#C6CEC3] bg-[#FFFFFF] text-[#1F2A26] hover:border-[#1F5C4A]"} ${!variant.inStock ? "opacity-70 line-through decoration-[#B3362B]" : ""}`,
											children: [variant.label, !variant.inStock ? " (Out of stock)" : ""]
										}, variant.id);
									})
								})] }),
								!canPurchase && /* @__PURE__ */ jsxs("div", {
									role: "alert",
									className: "mt-4 rounded-xl border border-[#B3362B]/40 bg-[#FAECEA] p-3.5 text-[15px] text-[#B3362B] flex items-start gap-2.5",
									children: [/* @__PURE__ */ jsx(AlertCircle, {
										className: "w-5 h-5 shrink-0 mt-0.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsxs("span", { children: [
										"This option is currently out of stock. Please pick another option or",
										" ",
										/* @__PURE__ */ jsx(Link, {
											to: "/contact",
											className: "underline underline-offset-4 font-medium",
											children: "contact us"
										}),
										" ",
										"for enquiries."
									] })]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-6",
									children: /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: handleAdd,
										disabled: !canPurchase,
										className: `w-full min-h-[52px] px-6 py-3.5 rounded-lg text-[16px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${!canPurchase ? "bg-[#DFE3DC] text-[#4C5A55] cursor-not-allowed" : addedFeedback ? "bg-[#174638] text-white cursor-pointer" : "bg-[#1F5C4A] text-white hover:bg-[#174638] cursor-pointer"}`,
										children: addedFeedback ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Check, {
											className: "w-5 h-5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ jsx("span", { children: "Added to cart" })] }) : !canPurchase ? /* @__PURE__ */ jsx("span", { children: "Currently out of stock" }) : /* @__PURE__ */ jsxs("span", { children: ["Add to cart — ", formatMoney(product.prices[currency], currency)] })
									})
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-5 rounded-xl border border-[#DFE3DC] bg-[#FFFFFF] p-4 flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(Truck, {
										className: "w-5 h-5 text-[#1F5C4A] shrink-0 mt-0.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsxs("div", {
										className: "text-[14px] text-[#4C5A55] leading-relaxed",
										children: [
											/* @__PURE__ */ jsxs("p", {
												className: "font-semibold text-[#1F2A26]",
												children: ["Delivery estimate to ", countryConfig.label]
											}),
											/* @__PURE__ */ jsx("p", {
												className: "mt-0.5",
												children: formatDeliveryEstimateLine(countryConfig.code)
											}),
											/* @__PURE__ */ jsx("p", {
												className: "mt-1",
												children: SITE_CONFIG.fulfilmentSummary
											})
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[24px] font-medium text-[#1F2A26]",
									children: "Key benefits"
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-3 text-[16px] text-[#4C5A55] leading-relaxed",
									children: product.description
								}),
								/* @__PURE__ */ jsx("ul", {
									className: "mt-4 space-y-2.5 text-[16px] text-[#1F2A26]",
									children: product.benefits.map((benefit) => /* @__PURE__ */ jsxs("li", {
										className: "flex items-start gap-2.5",
										children: [/* @__PURE__ */ jsx(Check, {
											className: "w-4 h-4 text-[#1F5C4A] shrink-0 mt-1.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ jsx("span", { children: benefit })]
									}, benefit))
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "font-display text-[24px] font-medium text-[#1F2A26] mb-4",
								children: "Specifications"
							}), /* @__PURE__ */ jsx("div", {
								className: "overflow-x-auto border-t border-[#DFE3DC]",
								children: /* @__PURE__ */ jsx("table", {
									className: "w-full text-left border-collapse text-[15px]",
									children: /* @__PURE__ */ jsxs("tbody", { children: [
										/* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC]",
											children: [/* @__PURE__ */ jsx("th", {
												scope: "row",
												className: "py-3 pr-4 font-semibold text-[#1F2A26] w-36 align-top",
												children: "Material"
											}), /* @__PURE__ */ jsx("td", {
												className: "py-3 text-[#4C5A55]",
												children: product.specs.material
											})]
										}),
										/* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC]",
											children: [/* @__PURE__ */ jsx("th", {
												scope: "row",
												className: "py-3 pr-4 font-semibold text-[#1F2A26] align-top",
												children: "Size"
											}), /* @__PURE__ */ jsx("td", {
												className: "py-3 text-[#4C5A55] tabular-nums",
												children: product.specs.dimensions
											})]
										}),
										/* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC]",
											children: [/* @__PURE__ */ jsx("th", {
												scope: "row",
												className: "py-3 pr-4 font-semibold text-[#1F2A26] align-top",
												children: "Weight"
											}), /* @__PURE__ */ jsx("td", {
												className: "py-3 text-[#4C5A55] tabular-nums",
												children: product.specs.weight
											})]
										}),
										/* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC]",
											children: [/* @__PURE__ */ jsx("th", {
												scope: "row",
												className: "py-3 pr-4 font-semibold text-[#1F2A26] align-top",
												children: "Care"
											}), /* @__PURE__ */ jsx("td", {
												className: "py-3 text-[#4C5A55]",
												children: product.specs.care
											})]
										}),
										/* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC]",
											children: [/* @__PURE__ */ jsx("th", {
												scope: "row",
												className: "py-3 pr-4 font-semibold text-[#1F2A26] align-top",
												children: "Included"
											}), /* @__PURE__ */ jsx("td", {
												className: "py-3 text-[#4C5A55]",
												children: product.specs.included
											})]
										})
									] })
								})
							})]
						}),
						product.sizeGuide && /* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[24px] font-medium text-[#1F2A26]",
									children: product.sizeGuide.heading
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-2 text-[15px] text-[#4C5A55]",
									children: product.sizeGuide.intro
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-4 overflow-x-auto border-t border-[#DFE3DC]",
									children: /* @__PURE__ */ jsxs("table", {
										className: "w-full text-left border-collapse text-[15px]",
										children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC] text-[#1F2A26]",
											children: [
												/* @__PURE__ */ jsx("th", {
													scope: "col",
													className: "py-2.5 pr-4 font-semibold",
													children: "Option"
												}),
												/* @__PURE__ */ jsx("th", {
													scope: "col",
													className: "py-2.5 pr-4 font-semibold",
													children: "Best for"
												}),
												/* @__PURE__ */ jsx("th", {
													scope: "col",
													className: "py-2.5 font-semibold",
													children: "Notes"
												})
											]
										}) }), /* @__PURE__ */ jsx("tbody", { children: product.sizeGuide.rows.map((row) => /* @__PURE__ */ jsxs("tr", {
											className: "border-b border-[#DFE3DC] text-[#4C5A55]",
											children: [
												/* @__PURE__ */ jsx("td", {
													className: "py-3 pr-4 font-medium text-[#1F2A26] tabular-nums whitespace-nowrap",
													children: row.option
												}),
												/* @__PURE__ */ jsx("td", {
													className: "py-3 pr-4",
													children: row.bestFor
												}),
												/* @__PURE__ */ jsx("td", {
													className: "py-3",
													children: row.notes
												})
											]
										}, row.option)) })]
									})
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[24px] font-medium text-[#1F2A26]",
									children: "Care & safety notes"
								}),
								/* @__PURE__ */ jsx("ul", {
									className: "mt-4 space-y-2.5 text-[16px] text-[#4C5A55] list-disc pl-5",
									children: product.careAndSafety.map((note) => /* @__PURE__ */ jsx("li", { children: note }, note))
								}),
								hasSafetyWarning && /* @__PURE__ */ jsxs("div", {
									className: "mt-5 rounded-xl border border-[#B3362B]/35 bg-[#FAECEA] p-4 text-[15px] text-[#1F2A26]",
									children: [
										/* @__PURE__ */ jsx("strong", {
											className: "text-[#B3362B]",
											children: "Ingredient safety reminder:"
										}),
										" Always verify spreads before serving. Xylitol (birch sugar) is toxic to dogs. Read our",
										" ",
										/* @__PURE__ */ jsx(Link, {
											to: "/guides/how-to-use-a-lick-mat-safely",
											className: "text-[#1F5C4A] font-medium underline underline-offset-4",
											children: "safe lick mat guide"
										}),
										" ",
										"before first use."
									]
								})
							]
						}),
						product.faq.length > 0 && /* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "font-display text-[24px] font-medium text-[#1F2A26] mb-4",
								children: "Product FAQ"
							}), /* @__PURE__ */ jsx(Accordion, {
								items: product.faq,
								defaultOpenIndex: 0
							})]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[24px] font-medium text-[#1F2A26] mb-4",
									children: "Shipping & returns"
								}),
								/* @__PURE__ */ jsx(Accordion, { items: shippingAccordionItems }),
								/* @__PURE__ */ jsxs("div", {
									className: "mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium",
									children: [/* @__PURE__ */ jsx(Link, {
										to: "/shipping-delivery",
										className: "text-[#1F5C4A] underline underline-offset-4",
										children: "Full shipping policy"
									}), /* @__PURE__ */ jsx(Link, {
										to: "/returns-refunds",
										className: "text-[#1F5C4A] underline underline-offset-4",
										children: "Full returns policy"
									})]
								})
							]
						}),
						relatedGuides.length > 0 && /* @__PURE__ */ jsxs("section", {
							className: "mt-10 pt-8 border-t border-[#DFE3DC]",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "font-sans text-[16px] font-semibold text-[#1F2A26] mb-3",
								children: "Helpful reading"
							}), /* @__PURE__ */ jsx("ul", {
								className: "space-y-2",
								children: relatedGuides.map((guide) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
									to: `/guides/${guide.slug}`,
									className: "inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 min-h-[40px]",
									children: [/* @__PURE__ */ jsx("span", { children: guide.title }), /* @__PURE__ */ jsx(ArrowRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})]
								}) }, guide.slug))
							})]
						})
					]
				})]
			}),
			relatedProducts.length > 0 && /* @__PURE__ */ jsxs("section", {
				className: "mt-20 pt-14 border-t border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[30px] font-medium text-[#1F2A26] mb-8",
					children: "Related products"
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12",
					children: relatedProducts.map((related) => /* @__PURE__ */ jsx(ProductCard, { product: related }, related.slug))
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-[#DFE3DC] px-4 py-2.5 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("div", {
						className: "text-[13px] text-[#4C5A55] truncate",
						children: product.name
					}), /* @__PURE__ */ jsx("div", {
						className: "text-[16px] font-semibold text-[#1F2A26] tabular-nums",
						children: formatMoney(product.prices[currency], currency)
					})]
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: handleAdd,
					disabled: !canPurchase,
					className: `min-h-[44px] px-5 rounded-lg text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors ${!canPurchase ? "bg-[#DFE3DC] text-[#4C5A55] cursor-not-allowed" : "bg-[#1F5C4A] text-white hover:bg-[#174638] cursor-pointer"}`,
					children: !canPurchase ? "Out of stock" : addedFeedback ? "Added" : "Add to cart"
				})]
			})
		]
	});
}
// src/pages/GuidesIndexPage.tsx
function GuidesIndexPage() {
	const guides = getAllGuides();
	const seo = getRouteSeo("/guides");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "max-w-3xl mb-12",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[46px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Pet care guides"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-[18px] text-[#4C5A55] leading-relaxed",
					children: "Plain-language articles written to help you pick the right size and use everyday pet gear safely. Each guide is currently marked draft for owner review before final publication."
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "divide-y divide-[#DFE3DC] border-t border-b border-[#DFE3DC]",
				children: guides.map((guide) => {
					const collection = COLLECTION_MAP[guide.collectionSlug];
					return /* @__PURE__ */ jsxs("article", {
						className: "py-8",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#4C5A55]",
								children: [
									/* @__PURE__ */ jsx("span", { children: collection?.name }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", { children: guide.readTime }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsxs("span", { children: ["Updated ", guide.lastUpdated] }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#1F2A26]",
										children: guide.statusLabel
									})
								]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "mt-2 font-display text-[28px] font-medium text-[#1F2A26]",
								children: /* @__PURE__ */ jsx(Link, {
									to: `/guides/${guide.slug}`,
									className: "hover:text-[#1F5C4A] transition-colors",
									children: guide.title
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-2.5 text-[16px] text-[#4C5A55] leading-relaxed max-w-[65ch]",
								children: guide.excerpt
							}),
							/* @__PURE__ */ jsxs(Link, {
								to: `/guides/${guide.slug}`,
								className: "mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 min-h-[44px]",
								children: [/* @__PURE__ */ jsx("span", { children: "Read guide" }), /* @__PURE__ */ jsx(ArrowRight, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})]
							})
						]
					}, guide.slug);
				})
			})
		]
	});
}
// src/pages/GuideDetailPage.tsx
function GuideDetailPage({ slug }) {
	const guide = getGuideBySlug(slug);
	const { currency } = useStore();
	if (!guide) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const seo = getRouteSeo(`/guides/${guide.slug}`);
	const collection = COLLECTION_MAP[guide.collectionSlug];
	const relatedProducts = guide.relatedProductSlugs.map((pSlug) => getLiveProductBySlug(pSlug)).filter((p) => Boolean(p));
	return /* @__PURE__ */ jsxs("article", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10 pb-8 border-b border-[#DFE3DC]",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "text-[14px] text-[#4C5A55] flex flex-wrap items-center gap-x-2 gap-y-1",
						children: [
							/* @__PURE__ */ jsx("span", { children: guide.statusLabel }),
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ jsx("span", { children: guide.author }),
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ jsxs("span", { children: ["Last updated ", guide.lastUpdated] }),
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ jsx("span", { children: guide.readTime })
						]
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "mt-3 font-display text-[34px] sm:text-[44px] font-medium tracking-[-0.02em] text-[#1F2A26] leading-[1.14]",
						children: guide.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-5 text-[18px] text-[#4C5A55] leading-relaxed",
						children: guide.intro
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "space-y-10",
				children: guide.sections.map((section) => /* @__PURE__ */ jsxs("section", { children: [
					/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: section.heading
					}),
					section.paragraphs.map((p, idx) => /* @__PURE__ */ jsx("p", {
						className: "mt-3 text-[17px] text-[#1F2A26]/90 leading-[1.7]",
						children: p
					}, idx)),
					section.bullets && /* @__PURE__ */ jsx("ul", {
						className: "mt-4 space-y-2.5 text-[17px] text-[#1F2A26]/90 list-disc pl-6 leading-relaxed",
						children: section.bullets.map((bullet) => /* @__PURE__ */ jsx("li", { children: bullet }, bullet))
					}),
					section.warningNote && /* @__PURE__ */ jsxs("div", {
						className: "mt-5 rounded-xl border border-[#B3362B]/40 bg-[#FAECEA] p-5 text-[16px] text-[#1F2A26] flex items-start gap-3",
						children: [/* @__PURE__ */ jsx(AlertTriangle, {
							className: "w-5 h-5 text-[#B3362B] shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsx("p", {
							className: "leading-relaxed",
							children: section.warningNote
						})]
					})
				] }, section.heading))
			}),
			guide.faq.length > 0 && /* @__PURE__ */ jsxs("section", {
				className: "mt-12 pt-10 border-t border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[26px] font-medium text-[#1F2A26] mb-4",
					children: "Frequently asked questions"
				}), /* @__PURE__ */ jsx(Accordion, {
					items: guide.faq,
					defaultOpenIndex: 0
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "mt-12 pt-10 border-t border-[#DFE3DC]",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[24px] font-medium text-[#1F2A26] mb-5",
						children: "Related items"
					}),
					/* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: relatedProducts.map((product) => /* @__PURE__ */ jsxs(Link, {
							to: `/products/${product.slug}`,
							className: "rounded-xl border border-[#DFE3DC] bg-[#FFFFFF] p-4 flex items-center gap-4 hover:border-[#1F5C4A] transition-colors",
							children: [product.images[0] && /* @__PURE__ */ jsx("img", {
								src: product.images[0].src,
								alt: "",
								width: 56,
								height: 74,
								loading: "lazy",
								className: "w-14 h-[74px] object-cover rounded-t-full rounded-b bg-[#ECEFE9] shrink-0"
							}), /* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ jsx("div", {
									className: "font-semibold text-[16px] text-[#1F2A26] truncate",
									children: product.name
								}), /* @__PURE__ */ jsx("div", {
									className: "text-[14px] text-[#4C5A55] tabular-nums",
									children: formatMoney(product.prices[currency], currency)
								})]
							})]
						}, product.slug))
					}),
					collection && /* @__PURE__ */ jsxs("div", {
						className: "mt-6 flex flex-wrap items-center gap-6",
						children: [/* @__PURE__ */ jsxs(Link, {
							to: `/collections/${collection.slug}`,
							className: "inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1F5C4A] hover:underline underline-offset-4 min-h-[44px]",
							children: [/* @__PURE__ */ jsxs("span", { children: ["Explore ", collection.name] }), /* @__PURE__ */ jsx(ArrowRight, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ jsx(Link, {
							to: "/guides",
							className: "inline-flex items-center text-[15px] font-medium text-[#4C5A55] hover:text-[#1F5C4A] min-h-[44px]",
							children: "Back to all guides"
						})]
					})
				]
			})
		]
	});
}
// src/pages/CartPage.tsx
function CartPage() {
	const { items, currency, country, countryConfig, subtotal, updateQuantity, removeFromCart, hydrated } = useStore();
	const seo = getRouteSeo("/cart");
	const shipping = calculateShipping(subtotal, country);
	const total = subtotal + shipping.amount;
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsx("h1", {
				className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26] mb-8",
				children: "Your cart"
			}),
			!hydrated ? /* @__PURE__ */ jsx("div", {
				className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-10 text-center text-[#4C5A55]",
				children: "Loading your cart…"
			}) : items.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-12 text-center",
				children: [
					/* @__PURE__ */ jsx(ShoppingBag, {
						className: "w-10 h-10 text-[#4C5A55] mx-auto stroke-[1.5]",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "mt-4 font-display text-[24px] font-medium text-[#1F2A26]",
						children: "Your cart is empty"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 text-[16px] text-[#4C5A55]",
						children: "Explore our everyday feeding, walking, and home essentials to add items."
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ jsx(Link, {
							to: "/collections/walk-travel",
							className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-medium text-[15px] inline-flex items-center hover:bg-[#174638] transition-colors",
							children: "Browse Walk & Travel"
						}), /* @__PURE__ */ jsx(Link, {
							to: "/collections/feeding-enrichment",
							className: "min-h-[48px] px-5 py-3 rounded-lg border border-[#C6CEC3] text-[#1F2A26] font-medium text-[15px] inline-flex items-center hover:border-[#1F5C4A] transition-colors",
							children: "Browse Feeding & Enrichment"
						})]
					})
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-8",
					children: [/* @__PURE__ */ jsx("ul", {
						className: "divide-y divide-[#DFE3DC] border-t border-b border-[#DFE3DC]",
						children: items.map((item) => {
							const unitPrice = item.prices[currency];
							const lineTotal = unitPrice * item.quantity;
							return /* @__PURE__ */ jsxs("li", {
								className: "py-6 flex gap-4 sm:gap-6 items-start",
								children: [/* @__PURE__ */ jsx(Link, {
									to: `/products/${item.slug}`,
									className: "shrink-0",
									children: /* @__PURE__ */ jsx("img", {
										src: item.image,
										alt: item.imageAlt,
										width: 88,
										height: 117,
										className: "w-20 sm:w-24 aspect-[3/4] object-cover rounded-t-full rounded-b-lg border border-[#DFE3DC] bg-[#ECEFE9]"
									})
								}), /* @__PURE__ */ jsxs("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ jsx("h2", {
													className: "font-sans text-[17px] font-semibold text-[#1F2A26]",
													children: /* @__PURE__ */ jsx(Link, {
														to: `/products/${item.slug}`,
														className: "hover:text-[#1F5C4A] transition-colors",
														children: item.name
													})
												}),
												/* @__PURE__ */ jsx("p", {
													className: "mt-0.5 text-[14px] text-[#4C5A55]",
													children: item.bundleSummary || item.variantLabel
												}),
												/* @__PURE__ */ jsxs("p", {
													className: "mt-1 text-[14px] text-[#4C5A55] tabular-nums",
													children: [formatMoney(unitPrice, currency), " each"]
												})
											]
										}), /* @__PURE__ */ jsx("p", {
											className: "text-[16px] font-semibold text-[#1F2A26] tabular-nums whitespace-nowrap",
											children: formatMoney(lineTotal, currency)
										})]
									}), /* @__PURE__ */ jsxs("div", {
										className: "mt-4 flex items-center justify-between gap-4",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "inline-flex items-center border border-[#C6CEC3] rounded-lg bg-[#FFFFFF]",
											children: [
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => updateQuantity(item.key, item.quantity - 1),
													"aria-label": `Decrease quantity for ${item.name}`,
													className: "min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#1F2A26] hover:bg-[#F7F8F5] rounded-l-lg cursor-pointer",
													children: /* @__PURE__ */ jsx(Minus, {
														className: "w-4 h-4",
														"aria-hidden": "true"
													})
												}),
												/* @__PURE__ */ jsx("span", {
													className: "min-w-[36px] text-center text-[15px] font-semibold tabular-nums",
													"aria-label": `Quantity ${item.quantity}`,
													children: item.quantity
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => updateQuantity(item.key, item.quantity + 1),
													"aria-label": `Increase quantity for ${item.name}`,
													className: "min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#1F2A26] hover:bg-[#F7F8F5] rounded-r-lg cursor-pointer",
													children: /* @__PURE__ */ jsx(Plus, {
														className: "w-4 h-4",
														"aria-hidden": "true"
													})
												})
											]
										}), /* @__PURE__ */ jsxs("button", {
											type: "button",
											onClick: () => removeFromCart(item.key),
											"aria-label": `Remove ${item.name} from cart`,
											className: "min-h-[44px] px-3 inline-flex items-center gap-1.5 text-[14px] text-[#B3362B] hover:bg-[#FAECEA] rounded-lg transition-colors cursor-pointer",
											children: [/* @__PURE__ */ jsx(Trash2, {
												className: "w-4 h-4",
												"aria-hidden": "true"
											}), /* @__PURE__ */ jsx("span", { children: "Remove" })]
										})]
									})]
								})]
							}, item.key);
						})
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-4 text-[13px] text-[#4C5A55]",
						children: SITE_CONFIG.pricingNotice
					})]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "lg:col-span-4 rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[22px] font-medium text-[#1F2A26]",
							children: "Order summary"
						}),
						/* @__PURE__ */ jsxs("dl", {
							className: "mt-5 space-y-3 text-[15px]",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex justify-between gap-4",
									children: [/* @__PURE__ */ jsx("dt", {
										className: "text-[#4C5A55]",
										children: "Subtotal"
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-medium text-[#1F2A26] tabular-nums",
										children: formatMoney(subtotal, currency)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#4C5A55]",
										children: [
											"Estimated shipping (",
											countryConfig.shortLabel,
											")"
										]
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-medium text-[#1F2A26] tabular-nums",
										children: shipping.isFree ? "Free" : formatMoney(shipping.amount, currency)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "pt-3 border-t border-[#DFE3DC] flex justify-between gap-4 text-[17px]",
									children: [/* @__PURE__ */ jsx("dt", {
										className: "font-semibold text-[#1F2A26]",
										children: "Estimated total"
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-semibold text-[#1F2A26] tabular-nums",
										children: formatMoney(total, currency)
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-3 text-[13px] text-[#4C5A55] leading-relaxed",
							children: [
								countryConfig.customsNote,
								" Delivery estimate: ",
								SITE_CONFIG.processingTime,
								" ",
								"processing + ",
								countryConfig.deliveryRangeLabel,
								"."
							]
						}),
						!shipping.isFree && shipping.remainingForFree > 0 && /* @__PURE__ */ jsxs("p", {
							className: "mt-2 text-[13px] text-[#1F5C4A]",
							children: [
								"Add ",
								formatMoney(shipping.remainingForFree, currency),
								" more for placeholder free shipping to ",
								countryConfig.shortLabel,
								"."
							]
						}),
						/* @__PURE__ */ jsx(Link, {
							to: "/checkout",
							className: "mt-6 w-full min-h-[50px] px-5 py-3 rounded-lg bg-[#1F5C4A] text-white font-semibold text-[16px] inline-flex items-center justify-center hover:bg-[#174638] transition-colors",
							children: "Proceed to guest checkout"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-3 text-[13px] text-[#4C5A55] text-center",
							children: [SITE_CONFIG.paymentNotice, " — no card details are collected on this site."]
						})
					]
				})]
			})
		]
	});
}
// src/lib/checkout.ts
function validateCheckoutCustomer(customer) {
	const errors = {};
	if (!customer.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) errors.email = "Please enter a valid email address.";
	if (!customer.fullName.trim() || customer.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
	if (!customer.addressLine1.trim()) errors.addressLine1 = "Please enter your street address.";
	if (!customer.city.trim()) errors.city = "Please enter your city.";
	if (customer.country !== "UAE" && !customer.postalCode.trim()) errors.postalCode = "Please enter your postal or ZIP code.";
	return errors;
}
function buildCheckoutPayload(items, customer, currency, subtotal, shipping) {
	return {
		currency,
		country: customer.country,
		subtotal,
		shipping,
		total: subtotal + shipping,
		customer,
		items: items.map((item) => ({
			slug: item.slug,
			name: item.name,
			variantId: item.variantId,
			variantLabel: item.variantLabel,
			quantity: item.quantity,
			unitPrice: item.prices[currency],
			bundleSummary: item.bundleSummary
		}))
	};
}
async function createCheckoutSession(payload) {
	try {
		const response = await fetch("/api/create-checkout", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify(payload)
		});
		const isJson = (response.headers.get("content-type") || "").includes("application/json");
		if (response.ok && isJson) {
			const data = await response.json();
			if (data && typeof data.checkoutUrl === "string" && data.checkoutUrl.startsWith("https://")) return {
				status: "redirect",
				provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
				checkoutUrl: data.checkoutUrl,
				sessionId: String(data.sessionId || "")
			};
			if (data && data.status === "coming_soon") return {
				status: "coming_soon",
				provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
				message: typeof data.message === "string" ? data.message : `${SITE_CONFIG.paymentNotice}. No order has been placed and no payment was collected.`
			};
		}
		if (response.status === 501 && isJson) {
			const data = await response.json();
			return {
				status: "coming_soon",
				provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
				message: typeof data.message === "string" ? data.message : `${SITE_CONFIG.paymentNotice}. No order has been placed and no payment was collected.`
			};
		}
		if (response.status === 404 || response.status === 405 || !isJson) return {
			status: "coming_soon",
			provider: SITE_CONFIG.paymentProviderPlanned,
			message: `${SITE_CONFIG.paymentNotice}. Hosted checkout (${SITE_CONFIG.paymentProviderPlanned}) is not connected in this preview, so no order was placed and no payment was collected.`
		};
		return {
			status: "error",
			message: "Unable to reach the checkout service right now. Please try again later."
		};
	} catch {
		return {
			status: "coming_soon",
			provider: SITE_CONFIG.paymentProviderPlanned,
			message: `${SITE_CONFIG.paymentNotice}. No order was placed and no payment was collected.`
		};
	}
}
// src/pages/CheckoutPage.tsx
function CheckoutPage() {
	const { items, currency, country, countryConfig, subtotal, setCountry, hydrated } = useStore();
	const seo = getRouteSeo("/checkout");
	const [customer, setCustomer] = useState({
		email: "",
		fullName: "",
		phone: "",
		addressLine1: "",
		addressLine2: "",
		city: "",
		region: "",
		postalCode: "",
		country,
		notes: ""
	});
	const [errors, setErrors] = useState({});
	const [submitting, setSubmitting] = useState(false);
	const [result, setResult] = useState(null);
	useEffect(() => {
		setCustomer((prev) => ({
			...prev,
			country
		}));
	}, [country]);
	const shipping = calculateShipping(subtotal, country);
	const total = subtotal + shipping.amount;
	const updateField = (field, value) => {
		setCustomer((prev) => ({
			...prev,
			[field]: value
		}));
		if (errors[field]) setErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setResult(null);
		const validationErrors = validateCheckoutCustomer(customer);
		if (Object.keys(validationErrors).length > 0) {
			setErrors(validationErrors);
			return;
		}
		setSubmitting(true);
		const checkoutResult = await createCheckoutSession(buildCheckoutPayload(items, customer, currency, subtotal, shipping.amount));
		setSubmitting(false);
		if (checkoutResult.status === "redirect") {
			window.location.assign(checkoutResult.checkoutUrl);
			return;
		}
		setResult(checkoutResult);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-8",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Guest checkout"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-[16px] text-[#4C5A55]",
					children: "Review your full total below. No account required and no card details are collected on this page."
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mb-8 rounded-xl border border-[#E9B949] bg-[#FBF4E1] p-4 sm:p-5 flex items-start gap-3 text-[15px] text-[#1F2A26]",
				children: [/* @__PURE__ */ jsx(Info, {
					className: "w-5 h-5 text-[#7A5908] shrink-0 mt-0.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: SITE_CONFIG.paymentNotice
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-1 text-[#4C5A55] leading-relaxed",
					children: [
						"This checkout connects to our Cloudflare Pages checkout endpoint (ready for",
						" ",
						SITE_CONFIG.paymentProviderPlanned,
						" hosted checkout). Submitting this form will not charge you or place a real order."
					]
				})] })]
			}),
			!hydrated ? /* @__PURE__ */ jsx("div", {
				className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-10 text-center text-[#4C5A55]",
				children: "Loading checkout…"
			}) : items.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-10 text-center",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-[17px] text-[#4C5A55]",
					children: "Your cart is empty. Add an item before proceeding to checkout."
				}), /* @__PURE__ */ jsx(Link, {
					to: "/collections/walk-travel",
					className: "mt-5 min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-medium text-[15px] inline-flex items-center hover:bg-[#174638]",
					children: "Browse products"
				})]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					noValidate: true,
					className: "lg:col-span-7 space-y-6",
					children: [
						/* @__PURE__ */ jsxs("section", {
							className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 space-y-4",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[22px] font-medium text-[#1F2A26]",
									children: "Contact details"
								}),
								/* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsxs("label", {
										htmlFor: "checkout-email",
										className: "block text-[14px] font-medium mb-1.5",
										children: ["Email address ", /* @__PURE__ */ jsx("span", {
											className: "text-[#B3362B]",
											children: "*"
										})]
									}),
									/* @__PURE__ */ jsx("input", {
										id: "checkout-email",
										type: "email",
										autoComplete: "email",
										value: customer.email,
										onChange: (e) => updateField("email", e.target.value),
										className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.email ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
										"aria-invalid": Boolean(errors.email),
										"aria-describedby": errors.email ? "checkout-email-error" : void 0
									}),
									errors.email && /* @__PURE__ */ jsx("p", {
										id: "checkout-email-error",
										className: "mt-1 text-[13px] text-[#B3362B]",
										children: errors.email
									})
								] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "checkout-phone",
									className: "block text-[14px] font-medium mb-1.5",
									children: "Phone number (optional, for courier updates)"
								}), /* @__PURE__ */ jsx("input", {
									id: "checkout-phone",
									type: "tel",
									autoComplete: "tel",
									value: customer.phone,
									onChange: (e) => updateField("phone", e.target.value),
									className: "w-full min-h-[46px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px]"
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 space-y-4",
							children: [
								/* @__PURE__ */ jsx("h2", {
									className: "font-display text-[22px] font-medium text-[#1F2A26]",
									children: "Shipping address"
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "checkout-country",
									className: "block text-[14px] font-medium mb-1.5",
									children: "Country / Region"
								}), /* @__PURE__ */ jsx("select", {
									id: "checkout-country",
									value: country,
									onChange: (e) => setCountry(e.target.value),
									className: "w-full min-h-[46px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px]",
									children: COUNTRY_LIST.map((c) => /* @__PURE__ */ jsxs("option", {
										value: c.code,
										children: [
											c.label,
											" (",
											c.currency,
											")"
										]
									}, c.code))
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsxs("label", {
										htmlFor: "checkout-name",
										className: "block text-[14px] font-medium mb-1.5",
										children: ["Full name ", /* @__PURE__ */ jsx("span", {
											className: "text-[#B3362B]",
											children: "*"
										})]
									}),
									/* @__PURE__ */ jsx("input", {
										id: "checkout-name",
										type: "text",
										autoComplete: "name",
										value: customer.fullName,
										onChange: (e) => updateField("fullName", e.target.value),
										className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.fullName ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
										"aria-invalid": Boolean(errors.fullName),
										"aria-describedby": errors.fullName ? "checkout-name-error" : void 0
									}),
									errors.fullName && /* @__PURE__ */ jsx("p", {
										id: "checkout-name-error",
										className: "mt-1 text-[13px] text-[#B3362B]",
										children: errors.fullName
									})
								] }),
								/* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsxs("label", {
										htmlFor: "checkout-address1",
										className: "block text-[14px] font-medium mb-1.5",
										children: ["Street address ", /* @__PURE__ */ jsx("span", {
											className: "text-[#B3362B]",
											children: "*"
										})]
									}),
									/* @__PURE__ */ jsx("input", {
										id: "checkout-address1",
										type: "text",
										autoComplete: "address-line1",
										value: customer.addressLine1,
										onChange: (e) => updateField("addressLine1", e.target.value),
										className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.addressLine1 ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
										"aria-invalid": Boolean(errors.addressLine1),
										"aria-describedby": errors.addressLine1 ? "checkout-address1-error" : void 0
									}),
									errors.addressLine1 && /* @__PURE__ */ jsx("p", {
										id: "checkout-address1-error",
										className: "mt-1 text-[13px] text-[#B3362B]",
										children: errors.addressLine1
									})
								] }),
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsxs("label", {
											htmlFor: "checkout-city",
											className: "block text-[14px] font-medium mb-1.5",
											children: ["City ", /* @__PURE__ */ jsx("span", {
												className: "text-[#B3362B]",
												children: "*"
											})]
										}),
										/* @__PURE__ */ jsx("input", {
											id: "checkout-city",
											type: "text",
											autoComplete: "address-level2",
											value: customer.city,
											onChange: (e) => updateField("city", e.target.value),
											className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.city ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
											"aria-invalid": Boolean(errors.city)
										}),
										errors.city && /* @__PURE__ */ jsx("p", {
											className: "mt-1 text-[13px] text-[#B3362B]",
											children: errors.city
										})
									] }), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsxs("label", {
											htmlFor: "checkout-postal",
											className: "block text-[14px] font-medium mb-1.5",
											children: [
												"Postal / ZIP code",
												" ",
												country !== "UAE" && /* @__PURE__ */ jsx("span", {
													className: "text-[#B3362B]",
													children: "*"
												})
											]
										}),
										/* @__PURE__ */ jsx("input", {
											id: "checkout-postal",
											type: "text",
											autoComplete: "postal-code",
											value: customer.postalCode,
											onChange: (e) => updateField("postalCode", e.target.value),
											className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.postalCode ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
											"aria-invalid": Boolean(errors.postalCode)
										}),
										errors.postalCode && /* @__PURE__ */ jsx("p", {
											className: "mt-1 text-[13px] text-[#B3362B]",
											children: errors.postalCode
										})
									] })]
								})
							]
						}),
						/* @__PURE__ */ jsxs("section", {
							className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2 text-[#1F2A26]",
									children: [/* @__PURE__ */ jsx(Lock, {
										className: "w-4 h-4 text-[#1F5C4A]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsx("h2", {
										className: "font-display text-[22px] font-medium",
										children: "Payment"
									})]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "mt-2 text-[15px] text-[#4C5A55] leading-relaxed",
									children: [
										SITE_CONFIG.paymentNotice,
										". When payments launch, clicking continue will redirect you securely to ",
										SITE_CONFIG.paymentProviderPlanned,
										" hosted checkout. Pawhaven never stores or collects card numbers directly."
									]
								}),
								result && /* @__PURE__ */ jsxs("div", {
									role: "alert",
									className: `mt-4 rounded-xl border p-4 text-[15px] flex items-start gap-3 ${result.status === "error" ? "border-[#B3362B]/40 bg-[#FAECEA] text-[#B3362B]" : "border-[#E9B949] bg-[#FBF4E1] text-[#1F2A26]"}`,
									children: [/* @__PURE__ */ jsx(AlertCircle, {
										className: "w-5 h-5 shrink-0 mt-0.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
										className: "font-semibold",
										children: result.status === "error" ? "Checkout unavailable" : SITE_CONFIG.paymentNotice
									}), /* @__PURE__ */ jsx("p", {
										className: "mt-1 text-[14px] leading-relaxed",
										children: result.message
									})] })]
								}),
								/* @__PURE__ */ jsx("button", {
									type: "submit",
									disabled: submitting,
									className: "mt-6 w-full min-h-[52px] px-6 py-3.5 rounded-lg bg-[#1F5C4A] text-white font-semibold text-[16px] hover:bg-[#174638] disabled:opacity-60 transition-colors cursor-pointer",
									children: submitting ? "Checking payment service…" : `Continue to payment (${formatMoney(total, currency)})`
								})
							]
						})
					]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "lg:col-span-5 rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 lg:sticky lg:top-[96px]",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[22px] font-medium text-[#1F2A26] mb-5",
							children: "Order summary"
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "divide-y divide-[#DFE3DC]",
							children: items.map((item) => /* @__PURE__ */ jsxs("li", {
								className: "py-3 flex justify-between gap-4 text-[15px]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ jsxs("p", {
										className: "font-medium text-[#1F2A26]",
										children: [
											item.name,
											" × ",
											item.quantity
										]
									}), /* @__PURE__ */ jsx("p", {
										className: "text-[13px] text-[#4C5A55]",
										children: item.bundleSummary || item.variantLabel
									})]
								}), /* @__PURE__ */ jsx("span", {
									className: "font-medium text-[#1F2A26] tabular-nums whitespace-nowrap",
									children: formatMoney(item.prices[currency] * item.quantity, currency)
								})]
							}, item.key))
						}),
						/* @__PURE__ */ jsxs("dl", {
							className: "mt-5 pt-4 border-t border-[#DFE3DC] space-y-2.5 text-[15px]",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ jsx("dt", {
										className: "text-[#4C5A55]",
										children: "Subtotal"
									}), /* @__PURE__ */ jsx("dd", {
										className: "tabular-nums",
										children: formatMoney(subtotal, currency)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#4C5A55]",
										children: [
											"Shipping (",
											countryConfig.shortLabel,
											")"
										]
									}), /* @__PURE__ */ jsx("dd", {
										className: "tabular-nums",
										children: shipping.isFree ? "Free" : formatMoney(shipping.amount, currency)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "pt-3 border-t border-[#DFE3DC] flex justify-between text-[18px] font-semibold text-[#1F2A26]",
									children: [/* @__PURE__ */ jsx("dt", { children: "Total before payment" }), /* @__PURE__ */ jsx("dd", {
										className: "tabular-nums",
										children: formatMoney(total, currency)
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-4 text-[13px] text-[#4C5A55] leading-relaxed",
							children: [
								"Delivery estimate: ",
								formatDeliveryEstimateLine(countryConfig.code),
								".",
								" ",
								countryConfig.customsNote
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-[13px] text-[#4C5A55]",
							children: SITE_CONFIG.pricingNotice
						}),
						/* @__PURE__ */ jsx(Link, {
							to: "/cart",
							className: "mt-5 inline-flex items-center min-h-[44px] text-[14px] font-medium text-[#1F5C4A] underline underline-offset-4",
							children: "Edit cart"
						})
					]
				})]
			})
		]
	});
}
// src/pages/OrderConfirmationPage.tsx
function OrderConfirmationPage() {
	const seo = getRouteSeo("/order-confirmation");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16",
		children: [/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }), /* @__PURE__ */ jsxs("div", {
			className: "rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-8 sm:p-10",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "inline-flex items-center gap-2 text-[14px] font-semibold text-[#1F5C4A]",
					children: [/* @__PURE__ */ jsx(Info, {
						className: "w-5 h-5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsx("span", { children: "No active order found" })]
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "mt-3 font-display text-[32px] sm:text-[38px] font-medium text-[#1F2A26]",
					children: "Order confirmation"
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-4 text-[17px] text-[#4C5A55] leading-relaxed",
					children: [
						SITE_CONFIG.paymentNotice,
						". Once hosted checkout via",
						" ",
						SITE_CONFIG.paymentProviderPlanned,
						" is connected, confirmed orders and receipts will appear here immediately after payment verification."
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[16px] text-[#4C5A55] leading-relaxed",
					children: [
						"If you landed on this page expecting a confirmation, no payment has been collected from this preview storefront. Please check your cart or contact",
						" ",
						/* @__PURE__ */ jsx("a", {
							href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
							className: "text-[#1F5C4A] font-medium underline underline-offset-4",
							children: SITE_CONFIG.supportEmail
						}),
						" ",
						"with any questions."
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ jsx(Link, {
						to: "/cart",
						className: "min-h-[48px] px-5 py-2.5 rounded-lg bg-[#1F5C4A] text-white font-medium text-[15px] inline-flex items-center hover:bg-[#174638]",
						children: "Return to cart"
					}), /* @__PURE__ */ jsx(Link, {
						to: "/",
						className: "min-h-[48px] px-5 py-2.5 rounded-lg border border-[#C6CEC3] text-[#1F2A26] font-medium text-[15px] inline-flex items-center hover:border-[#1F5C4A]",
						children: "Continue browsing"
					})]
				})
			]
		})]
	});
}
// src/pages/TrackOrderPage.tsx
function TrackOrderPage() {
	const seo = getRouteSeo("/track-order");
	const [orderRef, setOrderRef] = useState("");
	const [email, setEmail] = useState("");
	const [error, setError] = useState("");
	const [checked, setChecked] = useState(false);
	const handleSubmit = (e) => {
		e.preventDefault();
		if (!orderRef.trim() || !email.trim()) {
			setError("Please enter both your order reference and email address.");
			setChecked(false);
			return;
		}
		setError("");
		setChecked(true);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsx("h1", {
				className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
				children: "Track your order"
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-3 text-[17px] text-[#4C5A55] leading-relaxed",
				children: [
					SITE_CONFIG.fulfilmentSummary,
					" Processing takes ",
					SITE_CONFIG.processingTime,
					", followed by",
					" ",
					SITE_CONFIG.countries.UAE.deliveryRangeLabel,
					" depending on destination."
				]
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: handleSubmit,
				noValidate: true,
				className: "mt-8 rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 sm:p-8 space-y-5",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "track-order-ref",
						className: "block text-[14px] font-medium mb-1.5",
						children: "Order reference"
					}), /* @__PURE__ */ jsx("input", {
						id: "track-order-ref",
						type: "text",
						value: orderRef,
						onChange: (e) => setOrderRef(e.target.value),
						placeholder: "e.g. PH-1001",
						className: "w-full min-h-[46px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px]"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "track-order-email",
						className: "block text-[14px] font-medium mb-1.5",
						children: "Email used at checkout"
					}), /* @__PURE__ */ jsx("input", {
						id: "track-order-email",
						type: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "you@example.com",
						className: "w-full min-h-[46px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px]"
					})] }),
					error && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "text-[14px] text-[#B3362B]",
						children: error
					}),
					/* @__PURE__ */ jsx("button", {
						type: "submit",
						className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-semibold text-[15px] hover:bg-[#174638] transition-colors cursor-pointer",
						children: "Check status"
					}),
					checked && /* @__PURE__ */ jsxs("div", {
						role: "status",
						className: "rounded-xl border border-[#E9B949] bg-[#FBF4E1] p-4 text-[15px] text-[#1F2A26] flex items-start gap-3",
						children: [/* @__PURE__ */ jsx(Info, {
							className: "w-5 h-5 text-[#7A5908] shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ jsxs("p", {
							className: "leading-relaxed",
							children: [
								"Live automated order tracking is not connected yet because online payments are not active on this store. Once launched, courier tracking links will be emailed on dispatch and available here. For manual assistance, contact",
								" ",
								/* @__PURE__ */ jsx("a", {
									href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
									className: "text-[#1F5C4A] font-medium underline underline-offset-4",
									children: SITE_CONFIG.supportEmail
								}),
								"."
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex flex-wrap gap-6 text-[15px] font-medium",
				children: [/* @__PURE__ */ jsx(Link, {
					to: "/shipping-delivery",
					className: "text-[#1F5C4A] underline underline-offset-4",
					children: "Shipping & delivery windows"
				}), /* @__PURE__ */ jsx(Link, {
					to: "/contact",
					className: "text-[#1F5C4A] underline underline-offset-4",
					children: "Contact support"
				})]
			})
		]
	});
}
// src/pages/ShippingPage.tsx
function ShippingPage() {
	const seo = getRouteSeo("/shipping-delivery");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10 pb-6 border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Shipping & Delivery"
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[14px] text-[#4C5A55]",
					children: ["Last updated ", SITE_CONFIG.lastUpdated]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-8 text-[17px] text-[#1F2A26]/90 leading-[1.7]",
				children: [
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Where orders ship from"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: SITE_CONFIG.fulfilmentSummary
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: "Because orders travel internationally, please plan ahead rather than counting on next-day or express delivery. Total arrival time equals processing time plus transit time."
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Processing time"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"Orders are normally prepared and handed to the carrier within",
							" ",
							/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.processingTime }),
							" after payment confirmation. Weekends and public holidays are not counted as business days."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Estimated delivery ranges"
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-4 overflow-x-auto border-t border-[#DFE3DC]",
							children: /* @__PURE__ */ jsxs("table", {
								className: "w-full text-left border-collapse text-[15px]",
								children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
									className: "border-b border-[#DFE3DC] text-[#1F2A26]",
									children: [
										/* @__PURE__ */ jsx("th", {
											scope: "col",
											className: "py-3 pr-4 font-semibold",
											children: "Destination"
										}),
										/* @__PURE__ */ jsx("th", {
											scope: "col",
											className: "py-3 pr-4 font-semibold",
											children: "Estimated transit"
										}),
										/* @__PURE__ */ jsx("th", {
											scope: "col",
											className: "py-3 font-semibold",
											children: "Placeholder shipping fee"
										})
									]
								}) }), /* @__PURE__ */ jsx("tbody", { children: COUNTRY_LIST.map((c) => /* @__PURE__ */ jsxs("tr", {
									className: "border-b border-[#DFE3DC] text-[#4C5A55]",
									children: [
										/* @__PURE__ */ jsx("td", {
											className: "py-3 pr-4 font-medium text-[#1F2A26]",
											children: c.label
										}),
										/* @__PURE__ */ jsx("td", {
											className: "py-3 pr-4",
											children: c.deliveryRangeLabel
										}),
										/* @__PURE__ */ jsxs("td", {
											className: "py-3 tabular-nums",
											children: [
												formatMoney(c.shippingPlaceholder, c.currency),
												" (free over",
												" ",
												formatMoney(c.freeShippingThresholdPlaceholder, c.currency),
												")"
											]
										})
									]
								}, c.code)) })]
							})
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3 text-[14px] text-[#4C5A55]",
							children: "Shipping fees and thresholds above are placeholders until final carrier rates are confirmed."
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Customs duties, VAT & local taxes"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: "Depending on your destination country and the value of your parcel, import duties, VAT, or local sales taxes may be charged by customs authorities upon arrival."
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "mt-3 space-y-2 list-disc pl-6 text-[#4C5A55]",
							children: COUNTRY_LIST.map((c) => /* @__PURE__ */ jsxs("li", { children: [
								/* @__PURE__ */ jsxs("strong", {
									className: "text-[#1F2A26]",
									children: [c.label, ":"]
								}),
								" ",
								c.customsNote
							] }, c.code))
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Split parcels & delays"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3",
						children: "Multi-item orders—including bundles such as the Walk Kit—may ship in separate parcels if items are stored in different partner warehouses. Customs inspections, weather events, or peak holiday volumes can occasionally extend transit beyond the estimated window."
					})] }),
					/* @__PURE__ */ jsxs("section", {
						className: "pt-6 border-t border-[#DFE3DC] text-[15px] text-[#4C5A55]",
						children: [
							"Questions about a delivery window? Visit our",
							" ",
							/* @__PURE__ */ jsx(Link, {
								to: "/track-order",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "track order page"
							}),
							" ",
							"or email",
							" ",
							/* @__PURE__ */ jsx("a", {
								href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: SITE_CONFIG.supportEmail
							}),
							"."
						]
					})
				]
			})
		]
	});
}
// src/pages/ReturnsPage.tsx
function ReturnsPage() {
	const seo = getRouteSeo("/returns-refunds");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10 pb-6 border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Returns & Refunds"
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[14px] text-[#4C5A55]",
					children: ["Last updated ", SITE_CONFIG.lastUpdated]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-8 text-[17px] text-[#1F2A26]/90 leading-[1.7]",
				children: [
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: [SITE_CONFIG.returnWindowDays, "-day return window"]
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"You have ",
							/* @__PURE__ */ jsxs("strong", { children: [SITE_CONFIG.returnWindowDays, " days from the date of delivery"] }),
							" ",
							"to request a return on eligible items ordered from ",
							SITE_CONFIG.businessName,
							"."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Condition rules"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: SITE_CONFIG.returnConditionRule
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: "For bundle purchases such as the Walk Kit, change-of-mind returns require all items in the bundle to be returned together unused. If only one item in a bundle arrives faulty, we will address that item individually."
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Who pays return shipping"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3",
						children: SITE_CONFIG.returnShippingRule
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Refund timing"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3",
						children: SITE_CONFIG.refundTiming
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "How to start a return"
					}), /* @__PURE__ */ jsxs("ol", {
						className: "mt-3 space-y-2 list-decimal pl-6 text-[#4C5A55]",
						children: [
							/* @__PURE__ */ jsxs("li", { children: [
								"Email",
								" ",
								/* @__PURE__ */ jsx("a", {
									href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
									className: "text-[#1F5C4A] underline underline-offset-4",
									children: SITE_CONFIG.supportEmail
								}),
								" ",
								"or use our",
								" ",
								/* @__PURE__ */ jsx(Link, {
									to: "/contact",
									className: "text-[#1F5C4A] underline underline-offset-4",
									children: "contact form"
								}),
								" ",
								"with your order reference and reason for return."
							] }),
							/* @__PURE__ */ jsx("li", { children: "If an item arrived damaged or incorrect, attach a clear photo of the item and outer packaging so we can resolve it promptly." }),
							/* @__PURE__ */ jsx("li", { children: "Wait for written return instructions and the correct return address before posting the parcel. Do not send items back to an unconfirmed warehouse address." })
						]
					})] })
				]
			})
		]
	});
}
// src/pages/PrivacyPage.tsx
function PrivacyPage() {
	const seo = getRouteSeo("/privacy");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10 pb-6 border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Privacy Policy"
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[14px] text-[#4C5A55]",
					children: ["Last updated ", SITE_CONFIG.lastUpdated]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-8 text-[17px] text-[#1F2A26]/90 leading-[1.7]",
				children: [
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Who we are"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"This store is operated by ",
							/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.dataControllerName }),
							". Registered address: ",
							SITE_CONFIG.businessAddress,
							". For privacy questions, email",
							" ",
							/* @__PURE__ */ jsx("a", {
								href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: SITE_CONFIG.privacyEmail
							}),
							"."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Cookies & browser storage"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: SITE_CONFIG.cookieSummary
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3 text-[15px] text-[#4C5A55]",
							children: "Specifically, your browser stores three local keys strictly for storefront function: cart line items, selected country/currency, and dismissal of the essential storage notice. Clearing site data in your browser removes these immediately."
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Information we collect when you contact us or order"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-3",
							children: [
								"When online payments launch, checkout will collect your name, email address, delivery address, optional phone number, and order contents so we can fulfil your order and send dispatch updates. Payment card data will be handled exclusively by our hosted payment provider (",
								SITE_CONFIG.paymentProviderPlanned,
								")—never stored on our servers."
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: "Currently, online payments are not yet active and this website does not store form submissions on a backend database."
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [
						/* @__PURE__ */ jsx("h2", {
							className: "font-display text-[26px] font-medium text-[#1F2A26]",
							children: "Your rights (UK & EU GDPR)"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-3",
							children: SITE_CONFIG.ukGdprNotice
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-3",
							children: [
								"You also have the right to lodge a complaint with your local data protection authority (such as the Information Commissioner’s Office in the UK). To exercise any right, contact ",
								SITE_CONFIG.privacyEmail,
								"."
							]
						})
					] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "International transfers & retention"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"Because ",
							SITE_CONFIG.businessName,
							" serves customers in the UAE, UK, and USA and ships from partner warehouses overseas, necessary delivery information (name, address, and order details) will be shared with fulfilment and courier partners strictly to deliver your parcel when ordering is live. Order records are kept only as long as required for customer support, warranty handling, and tax/accounting law [OWNER TO CONFIRM]."
						]
					})] })
				]
			})
		]
	});
}
// src/pages/TermsPage.tsx
function TermsPage() {
	const seo = getRouteSeo("/terms");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10 pb-6 border-b border-[#DFE3DC]",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Terms & Conditions"
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[14px] text-[#4C5A55]",
					children: ["Last updated ", SITE_CONFIG.lastUpdated]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-8 text-[17px] text-[#1F2A26]/90 leading-[1.7]",
				children: [
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "1. Store status & placeholder content"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"This storefront is operated by ",
							/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.legalName }),
							". Until live payments open, prices displayed are placeholders and online checkout is inactive (",
							SITE_CONFIG.paymentNotice,
							"). No binding order contract is formed until live payment is accepted and confirmed in writing."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "2. Pricing, currencies & taxes"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"Prices are shown in AED (UAE), GBP (UK), or USD (USA) based on your selected region. Import duties, VAT, or local sales taxes may apply depending on destination customs rules. Please review our",
							" ",
							/* @__PURE__ */ jsx(Link, {
								to: "/shipping-delivery",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "Shipping & Delivery policy"
							}),
							" ",
							"for details."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "3. Product use & pet safety"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"Products sold by ",
							SITE_CONFIG.businessName,
							" are everyday pet accessories and feeding enrichment tools. They are not veterinary treatments or medical devices, and we make no health, calming, or anxiety claims. Always supervise pets around silicone lick mats, leashes, beds, and handles, and inspect items regularly for wear."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "4. Delivery, returns & consumer rights"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							"Delivery windows are estimates, not guaranteed arrival dates. Returns are governed by our",
							" ",
							/* @__PURE__ */ jsx(Link, {
								to: "/returns-refunds",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "Returns & Refunds policy"
							}),
							" ",
							"(",
							SITE_CONFIG.returnWindowDays,
							" days from delivery for eligible unused items). Nothing in these terms affects statutory consumer rights that cannot be excluded under applicable law in your country."
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "5. Contact"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-3",
						children: [
							SITE_CONFIG.legalName,
							" · ",
							SITE_CONFIG.businessAddress,
							" ·",
							" ",
							/* @__PURE__ */ jsx("a", {
								href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: SITE_CONFIG.supportEmail
							})
						]
					})] })
				]
			})
		]
	});
}
// src/pages/ContactPage.tsx
function ContactPage() {
	const seo = getRouteSeo("/contact");
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [topic, setTopic] = useState("General enquiry");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState({});
	const [mailtoHref, setMailtoHref] = useState(null);
	const handleSubmit = (e) => {
		e.preventDefault();
		const nextErrors = {};
		if (!name.trim()) nextErrors.name = "Please enter your name.";
		if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = "Please enter a valid email address.";
		if (!message.trim() || message.trim().length < 10) nextErrors.message = "Please include a short message (at least 10 characters).";
		if (Object.keys(nextErrors).length > 0) {
			setErrors(nextErrors);
			setMailtoHref(null);
			return;
		}
		setErrors({});
		const subject = encodeURIComponent(`[Pawhaven] ${topic} — ${name.trim()}`);
		const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`);
		setMailtoHref(`mailto:${SITE_CONFIG.contactFormEmailTarget}?subject=${subject}&body=${body}`);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "max-w-2xl mb-10",
				children: [/* @__PURE__ */ jsxs("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: ["Contact ", SITE_CONFIG.businessName]
				}), /* @__PURE__ */ jsxs("p", {
					className: "mt-3 text-[18px] text-[#4C5A55] leading-relaxed",
					children: [
						"Have a question about sizing, shipping timelines, or product care? Send us an email below. Expected response time: ",
						SITE_CONFIG.responseTime,
						"."
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					noValidate: true,
					className: "lg:col-span-7 rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 sm:p-8 space-y-5",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("label", {
								htmlFor: "contact-name",
								className: "block text-[14px] font-medium mb-1.5",
								children: ["Your name ", /* @__PURE__ */ jsx("span", {
									className: "text-[#B3362B]",
									children: "*"
								})]
							}),
							/* @__PURE__ */ jsx("input", {
								id: "contact-name",
								type: "text",
								value: name,
								onChange: (e) => setName(e.target.value),
								className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.name ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
								"aria-invalid": Boolean(errors.name)
							}),
							errors.name && /* @__PURE__ */ jsx("p", {
								className: "mt-1 text-[13px] text-[#B3362B]",
								children: errors.name
							})
						] }),
						/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("label", {
								htmlFor: "contact-email",
								className: "block text-[14px] font-medium mb-1.5",
								children: ["Email address ", /* @__PURE__ */ jsx("span", {
									className: "text-[#B3362B]",
									children: "*"
								})]
							}),
							/* @__PURE__ */ jsx("input", {
								id: "contact-email",
								type: "email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								className: `w-full min-h-[46px] px-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] ${errors.email ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
								"aria-invalid": Boolean(errors.email)
							}),
							errors.email && /* @__PURE__ */ jsx("p", {
								className: "mt-1 text-[13px] text-[#B3362B]",
								children: errors.email
							})
						] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "contact-topic",
							className: "block text-[14px] font-medium mb-1.5",
							children: "Topic"
						}), /* @__PURE__ */ jsxs("select", {
							id: "contact-topic",
							value: topic,
							onChange: (e) => setTopic(e.target.value),
							className: "w-full min-h-[46px] px-3.5 rounded-lg border border-[#C6CEC3] bg-[#F7F8F5] text-[16px]",
							children: [
								/* @__PURE__ */ jsx("option", { children: "General enquiry" }),
								/* @__PURE__ */ jsx("option", { children: "Product sizing or care" }),
								/* @__PURE__ */ jsx("option", { children: "Shipping & customs" }),
								/* @__PURE__ */ jsx("option", { children: "Returns & refunds" }),
								/* @__PURE__ */ jsx("option", { children: "Restock interest" })
							]
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("label", {
								htmlFor: "contact-message",
								className: "block text-[14px] font-medium mb-1.5",
								children: ["Message ", /* @__PURE__ */ jsx("span", {
									className: "text-[#B3362B]",
									children: "*"
								})]
							}),
							/* @__PURE__ */ jsx("textarea", {
								id: "contact-message",
								rows: 5,
								value: message,
								onChange: (e) => setMessage(e.target.value),
								className: `w-full p-3.5 rounded-lg border bg-[#F7F8F5] text-[16px] resize-y ${errors.message ? "border-[#B3362B]" : "border-[#C6CEC3]"}`,
								"aria-invalid": Boolean(errors.message)
							}),
							errors.message && /* @__PURE__ */ jsx("p", {
								className: "mt-1 text-[13px] text-[#B3362B]",
								children: errors.message
							})
						] }),
						/* @__PURE__ */ jsx("button", {
							type: "submit",
							className: "min-h-[48px] px-6 py-3 rounded-lg bg-[#1F5C4A] text-white font-semibold text-[16px] hover:bg-[#174638] transition-colors cursor-pointer",
							children: "Prepare email"
						}),
						mailtoHref && /* @__PURE__ */ jsxs("div", {
							role: "status",
							className: "rounded-xl border border-[#1F5C4A]/35 bg-[#EBF1EE] p-4 text-[15px] text-[#1F2A26] space-y-3",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(Check, {
									className: "w-5 h-5 text-[#1F5C4A] shrink-0 mt-0.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsxs("p", { children: [
									"Your message is ready to send via your email app. Because this static site does not store enquiries on a backend yet, clicking the button below opens a pre-filled email to ",
									SITE_CONFIG.contactFormEmailTarget,
									"."
								] })]
							}), /* @__PURE__ */ jsxs("a", {
								href: mailtoHref,
								className: "min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1F5C4A] text-white font-medium text-[14px] inline-flex items-center gap-2 hover:bg-[#174638]",
								children: [/* @__PURE__ */ jsx(Mail, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ jsx("span", { children: "Open in email app" })]
							})]
						})
					]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "lg:col-span-5 rounded-2xl border border-[#DFE3DC] bg-[#FFFFFF] p-6 sm:p-8 space-y-5 text-[15px]",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[24px] font-medium text-[#1F2A26]",
						children: "Business details"
					}), /* @__PURE__ */ jsxs("dl", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Business name"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5 text-[#4C5A55]",
								children: SITE_CONFIG.legalName
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Support email"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5",
								children: /* @__PURE__ */ jsx("a", {
									href: `mailto:${SITE_CONFIG.contactFormEmailTarget}`,
									className: "text-[#1F5C4A] underline underline-offset-4 break-words",
									children: SITE_CONFIG.supportEmail
								})
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Phone"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5 text-[#4C5A55]",
								children: SITE_CONFIG.phone
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Address"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5 text-[#4C5A55]",
								children: SITE_CONFIG.businessAddress
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Support hours"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5 text-[#4C5A55]",
								children: SITE_CONFIG.supportHours
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "font-semibold text-[#1F2A26]",
								children: "Response time"
							}), /* @__PURE__ */ jsx("dd", {
								className: "mt-0.5 text-[#4C5A55]",
								children: SITE_CONFIG.responseTime
							})] })
						]
					})]
				})]
			})
		]
	});
}
// src/pages/AboutPage.tsx
function AboutPage() {
	const seo = getRouteSeo("/about");
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsx("header", {
				className: "mb-10 pb-6 border-b border-[#DFE3DC]",
				children: /* @__PURE__ */ jsxs("h1", {
					className: "font-display text-[36px] sm:text-[44px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: ["About ", SITE_CONFIG.businessName]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-7 text-[17px] text-[#1F2A26]/90 leading-[1.72]",
				children: [
					/* @__PURE__ */ jsxs("p", { children: [SITE_CONFIG.businessName, " is a small, straightforward online store built around a simple idea: most pet owners do not need a warehouse full of novelty gadgets—just a handful of useful everyday items explained honestly."] }),
					/* @__PURE__ */ jsx("p", { children: "Rather than filling pages with exaggerated promises, fake countdown timers, or invented reviews, we focus on clear dimensions in centimetres and inches, plain care instructions, and upfront safety notes—including reminders to supervise feeding enrichment tools and check ingredient labels carefully." }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "How we keep things honest"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "mt-4 space-y-3 list-disc pl-6 text-[#4C5A55]",
						children: [
							/* @__PURE__ */ jsxs("li", { children: [
								/* @__PURE__ */ jsx("strong", {
									className: "text-[#1F2A26]",
									children: "Realistic shipping times:"
								}),
								" ",
								SITE_CONFIG.fulfilmentSummary,
								" We list processing time (",
								SITE_CONFIG.processingTime,
								") alongside estimated international transit ranges instead of promising express air shipping we cannot guarantee."
							] }),
							/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", {
								className: "text-[#1F2A26]",
								children: "No inflated claims:"
							}), " We do not make health, calming, or anxiety claims for our products. Our silicone lick mat is described for what it is: supervised feeding enrichment."] }),
							/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", {
								className: "text-[#1F2A26]",
								children: "No fabricated proof:"
							}), " You will not find invented customer reviews, stock counters, press logos, or stock-photo teams on this site."] }),
							/* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("strong", {
								className: "text-[#1F2A26]",
								children: "Clear pre-launch labelling:"
							}), " Until final photography, carrier lanes, and hosted checkout are confirmed, placeholder prices, placeholder images, and draft guides are labelled openly."] })
						]
					})] }),
					/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
						className: "font-display text-[26px] font-medium text-[#1F2A26]",
						children: "Where we serve"
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-3",
						children: "The store is set up for households in the United Arab Emirates (AED), the United Kingdom (GBP), and the United States (USD). Switch regions at any time from the header to view matching currency prices and delivery estimates."
					})] }),
					/* @__PURE__ */ jsxs("section", {
						className: "pt-6 border-t border-[#DFE3DC] flex flex-wrap gap-6 text-[15px] font-medium",
						children: [
							/* @__PURE__ */ jsx(Link, {
								to: "/collections/walk-travel",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "Explore our products"
							}),
							/* @__PURE__ */ jsx(Link, {
								to: "/guides",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "Read our care guides"
							}),
							/* @__PURE__ */ jsx(Link, {
								to: "/contact",
								className: "text-[#1F5C4A] underline underline-offset-4",
								children: "Get in touch"
							})
						]
					})
				]
			})
		]
	});
}
// src/data/faqs.ts
var STORE_FAQS = [
	{
		category: "Shipping & Delivery",
		question: "Where do Pawhaven orders ship from?",
		answer: `${SITE_CONFIG.fulfilmentSummary} We publish processing and transit ranges upfront instead of promising unrealistic express delivery.`
	},
	{
		category: "Shipping & Delivery",
		question: "How long will my order take to arrive?",
		answer: `Allow ${SITE_CONFIG.processingTime} for processing, plus an estimated ${SITE_CONFIG.countries.UAE.deliveryRangeLabel} transit time to the UAE, UK, or USA. These windows are placeholders while carrier lanes are finalised.`
	},
	{
		category: "Shipping & Delivery",
		question: "Will I have to pay customs duties or VAT?",
		answer: "Possibly. Import duties, VAT, or local sales/use taxes may apply depending on your destination country and parcel value. Any applicable import charges are set by local customs authorities and are typically paid by the recipient."
	},
	{
		category: "Payments & Checkout",
		question: "Why can I not complete payment right now?",
		answer: `${SITE_CONFIG.paymentNotice}. We are integrating hosted checkout via ${SITE_CONFIG.paymentProviderPlanned}. Pawhaven never collects or stores card numbers directly on this site.`
	},
	{
		category: "Payments & Checkout",
		question: "Do I need to create an account to order?",
		answer: "No. Checkout is designed as a straightforward guest flow showing your full total before you are handed to payment."
	},
	{
		category: "Returns & Refunds",
		question: "What is your return window?",
		answer: `You may request a return within ${SITE_CONFIG.returnWindowDays} days of delivery. ${SITE_CONFIG.returnConditionRule}`
	},
	{
		category: "Returns & Refunds",
		question: "Who pays for return shipping?",
		answer: SITE_CONFIG.returnShippingRule
	},
	{
		category: "Returns & Refunds",
		question: "How long do refunds take?",
		answer: SITE_CONFIG.refundTiming
	},
	{
		category: "Products & Safety",
		question: "Are the prices and product photos final?",
		answer: `${SITE_CONFIG.pricingNotice} ${SITE_CONFIG.imageryNotice}`
	},
	{
		category: "Products & Safety",
		question: "Are silicone lick mats chew-proof?",
		answer: "No. Our lick mat is a feeding enrichment tool, not a chew toy. Always supervise your pet during use and pick the mat up once licking stops."
	}
];
// src/pages/FaqPage.tsx
function FaqPage() {
	const seo = getRouteSeo("/faq");
	const categories = Array.from(new Set(STORE_FAQS.map((item) => item.category)));
	return /* @__PURE__ */ jsxs("div", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14",
		children: [
			/* @__PURE__ */ jsx(Breadcrumbs, { items: seo.breadcrumbs }),
			/* @__PURE__ */ jsxs("header", {
				className: "mb-10",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "font-display text-[36px] sm:text-[42px] font-medium tracking-[-0.02em] text-[#1F2A26]",
					children: "Frequently asked questions"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-3 text-[18px] text-[#4C5A55] leading-relaxed",
					children: "Plain answers covering shipping, customs duties, returns, safety, and upcoming online payments."
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "space-y-10",
				children: categories.map((category) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
					className: "font-display text-[24px] font-medium text-[#1F2A26] mb-3",
					children: category
				}), /* @__PURE__ */ jsx(Accordion, {
					items: STORE_FAQS.filter((item) => item.category === category),
					defaultOpenIndex: category === categories[0] ? 0 : -1
				})] }, category))
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-12 pt-8 border-t border-[#DFE3DC] text-[15px] text-[#4C5A55]",
				children: [
					"Still have a question?",
					" ",
					/* @__PURE__ */ jsx(Link, {
						to: "/contact",
						className: "text-[#1F5C4A] font-medium underline underline-offset-4",
						children: "Contact support"
					}),
					" ",
					"or read our",
					" ",
					/* @__PURE__ */ jsx(Link, {
						to: "/guides",
						className: "text-[#1F5C4A] font-medium underline underline-offset-4",
						children: "pet care guides"
					}),
					"."
				]
			})
		]
	});
}
// src/entry-server.tsx
function StaticActiveRoute({ path }) {
	const route = matchRoute(path);
	switch (route.type) {
		case "home": return /* @__PURE__ */ jsx(HomePage, {});
		case "collection": return /* @__PURE__ */ jsx(CollectionPage, { slug: route.slug });
		case "product": return /* @__PURE__ */ jsx(ProductPage, { slug: route.slug });
		case "guides": return /* @__PURE__ */ jsx(GuidesIndexPage, {});
		case "guide": return /* @__PURE__ */ jsx(GuideDetailPage, { slug: route.slug });
		case "cart": return /* @__PURE__ */ jsx(CartPage, {});
		case "checkout": return /* @__PURE__ */ jsx(CheckoutPage, {});
		case "order-confirmation": return /* @__PURE__ */ jsx(OrderConfirmationPage, {});
		case "track-order": return /* @__PURE__ */ jsx(TrackOrderPage, {});
		case "shipping-delivery": return /* @__PURE__ */ jsx(ShippingPage, {});
		case "returns-refunds": return /* @__PURE__ */ jsx(ReturnsPage, {});
		case "privacy": return /* @__PURE__ */ jsx(PrivacyPage, {});
		case "terms": return /* @__PURE__ */ jsx(TermsPage, {});
		case "contact": return /* @__PURE__ */ jsx(ContactPage, {});
		case "about": return /* @__PURE__ */ jsx(AboutPage, {});
		case "faq": return /* @__PURE__ */ jsx(FaqPage, {});
		default: return /* @__PURE__ */ jsx(NotFoundPage, {});
	}
}
function renderRoute(path) {
	const seo = getRouteSeo(path);
	return {
		html: renderToString(/* @__PURE__ */ jsx(RouterProvider, {
			initialPath: path,
			children: /* @__PURE__ */ jsx(StoreProvider, { children: /* @__PURE__ */ jsx(Layout, { children: /* @__PURE__ */ jsx(StaticActiveRoute, { path }) }) })
		})),
		seo
	};
}
export { getAllPrerenderPaths, getStaticIndexablePaths, renderRoute };
