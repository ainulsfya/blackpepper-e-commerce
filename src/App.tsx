import { useEffect, useMemo, useState, type FormEvent } from "react";
import ProductHoverCard from "./ProductHoverCard";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRoute from "./pages/admin/AdminRoute";
import EducationPage from "./EducationPage";
import CompanyProfilePage from "./CompanyProfilePage";
import { getProductValueAdded } from "./productValueAdded";
import { CartProvider, useCart } from "./CartContext";
import CartDrawer from "./CartDrawer";
import { supabase } from "./lib/supabase";

function App() {
  return (
    <CartProvider>
      <StorefrontView />
    </CartProvider>
  );
}

type Product = {
  name: string;
  category: string;
  kind: "pouch" | "bottle" | "jar" | "spray";
  color: string;
  size: string;
  price: string;
  description: string;
  details: string;
  highlights: string[];
  howToUse: string;
  image?: string;
  imageAlt?: string;
  photoCredit?: string;
  featured?: boolean;
};

type ChatMessage = {
  from: "bot" | "customer";
  text: string;
  suggestions?: Product[];
};

type CustomerAccount = {
  name: string;
  email: string;
  password: string;
};

type InfoPageKey = "about" | "faq" | "returns" | "shipping" | "terms";
type ActivePageView = "store" | "education" | "company-profile";

const toProductSlug = (name: string) => name.toLowerCase().trim().replace(/\s+/g, "-");

const infoPagesContent: Record<
  InfoPageKey,
  {
    eyebrow: string;
    title: string;
    sections: { heading: string; body: string }[];
  }
> = {
  about: {
    eyebrow: "This is Piperine",
    title: "About Us",
    sections: [
      {
        heading: "Rooted in Kuala Nerang, Kedah",
        body: "Piperine was founded with a simple mission: to unlock the everyday wellness potential of locally grown Malaysian black pepper. Working closely with harvests in Kuala Nerang, Kedah, we craft purposeful products that bring natural warmth into modern routines.",
      },
      {
        heading: "Precision Healing Through Piperine",
        body: "Black pepper is far more than a kitchen spice. Rich in natural piperine, our small-batch formulations span four thoughtful families—F&B, Personal Care, Healthcare, and Everyday Safety—designed to support comfort, nourishment, and confidence.",
      },
      {
        heading: "Small-Batch Craftsmanship",
        body: "Every jar, pouch, and bottle is produced in carefully monitored batches to preserve botanical potency, aroma, and quality from our local farms to homes around the world.",
      },
    ],
  },
  faq: {
    eyebrow: "Customer Service",
    title: "Frequently Asked Questions",
    sections: [
      {
        heading: "Do I need an account to place an order?",
        body: "No. Creating an account is completely optional. You can browse, add items to your bag, and complete your order as a guest, or register an account to save your details for faster future visits.",
      },
      {
        heading: "Where are Piperine products made?",
        body: "All Piperine products are formulated and crafted in small batches in Malaysia using locally sourced black pepper from Kuala Nerang, Kedah.",
      },
      {
        heading: "Are your products safe for sensitive skin or daily consumption?",
        body: "Our F&B items are crafted for everyday enjoyment, while our personal care and healthcare items are made with botanical blends. Please review the 'How to use' instructions on each product modal—for example, diluting Essential Oil with a carrier oil before topical application.",
      },
      {
        heading: "How can I contact customer support?",
        body: "You can reach us anytime via email at hellopiperine@gmail.com or message us directly on WhatsApp at +60 11-2742 6615.",
      },
    ],
  },
  returns: {
    eyebrow: "Customer Service",
    title: "Return & Exchange Policies",
    sections: [
      {
        heading: "14 to 30-Day Return Window",
        body: "You have 14 to 30 days from the date of delivery to request a return or exchange on eligible items.",
      },
      {
        heading: "Eligibility Conditions",
        body: "To qualify for a return or exchange, products must be unused, unopened, and in their original sealed packaging with proof of purchase. For hygiene and safety reasons, opened F&B consumables, personal care jars/oils, and safety sprays cannot be returned unless damaged or defective upon arrival.",
      },
      {
        heading: "Damaged or Incorrect Items",
        body: "If your order arrives damaged or incorrect, please contact hellopiperine@gmail.com or WhatsApp us within 7 days of receipt with photos of the item and packaging so we can arrange a replacement or refund promptly.",
      },
    ],
  },
  shipping: {
    eyebrow: "Customer Service",
    title: "International Shipping & Deliveries",
    sections: [
      {
        heading: "Domestic Delivery (Malaysia)",
        body: "Orders within Peninsular Malaysia typically arrive within 2–4 business days, while Sabah & Sarawak deliveries take 4–7 business days via tracked courier.",
      },
      {
        heading: "Worldwide International Shipping",
        body: "We ship Piperine products globally from Malaysia. International transit times generally range from 7–18 business days depending on destination country and local customs clearance.",
      },
      {
        heading: "Customs, Duties & Restricted Items",
        body: "International customers are responsible for any import duties, taxes, or customs fees levied by their destination country. Please note that Pocket Pepper Spray is subject to local import and aviation regulations and may not be eligible for air shipment to certain countries.",
      },
    ],
  },
  terms: {
    eyebrow: "This is Piperine",
    title: "Terms and Conditions",
    sections: [
      {
        heading: "Acceptance of Terms",
        body: "By browsing or buying from our website or store, you agree to follow these Terms and Conditions and any applicable local consumer laws.",
      },
      {
        heading: "Product Information & Wellness Disclaimer",
        body: "Product descriptions, highlights, and advisor recommendations on this website are provided for general wellness and informational purposes only and do not constitute medical advice. Always read product labels and consult a healthcare professional if you have specific medical conditions.",
      },
      {
        heading: "Orders, Pricing & Availability",
        body: "All prices are listed in Malaysian Ringgit (RM) unless stated otherwise. Because our products are made in small batches, availability is subject to stock levels, and we reserve the right to update product specifications or pricing without prior notice.",
      },
    ],
  },
};

const videos = [
  { id: 1, title: "Body Scrub", src: "/videos/piperine-body-scrub-new.mp4" },
  { id: 2, title: "Masssage Oil", src: "/videos/piperine-massage-oil-new.mp4" },
  { id: 3, title: "Herbal Tea", src: "/videos/herbal_tea-vid.mp4" },
];

export function VideoGallery() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <h2 className="text-2xl font-bold text-center mb-8">Featured Videos</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {videos.map((video) => (
          <div
            key={video.id}
            className="rounded-xl overflow-hidden shadow-md bg-white border border-gray-100"
          >
            <video
              controls
              preload="metadata"
              playsInline
              className="w-full aspect-video object-cover bg-black"
            >
              <source src={video.src} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="p-4">
              <h3 className="font-semibold text-base">{video.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const categories = [
  { name: "F&B", description: "Honey, tea & pepper candy", number: "01" },
  { name: "Personal Care", description: "Oils, scrubs & artisan soap", number: "02" },
  { name: "Healthcare", description: "Herbal care & slimming gel", number: "03" },
  { name: "Safety", description: "Everyday pepper protection", number: "04" },
];

const catalogueContent: Record<string, { title: string; subtitle: string; collection: string }> = {
  All: {
    title: "Purposeful care,\nrooted in pepper.",
    subtitle: "The complete Piperine collection · 10 products",
    collection: "Products crafted with locally grown pepper in Kuala Nerang, Kedah.",
  },
  "F&B": {
    title: "A little warmth\nfor your table.",
    subtitle: "F&B · Honey, tea & pepper candy · 3 products",
    collection: "Pantry essentials with a warm Piperine finish.",
  },
  "Personal Care": {
    title: "Botanical rituals\nfor everyday care.",
    subtitle: "Personal Care · Oils, scrub, soap & massage care · 4 products",
    collection: "Body-care essentials created for thoughtful daily rituals.",
  },
  Healthcare: {
    title: "Warmth made\nfor daily wellbeing.",
    subtitle: "Healthcare · Herbal care & body gel · 2 products",
    collection: "Traditional-inspired products for a considered wellness routine.",
  },
  Safety: {
    title: "Confidence that\ntravels with you.",
    subtitle: "Safety · Everyday personal protection · 1 product",
    collection: "A compact personal-safety essential designed for everyday carry.",
  },
};

const products: Product[] = [
  {
    name: "Pepper Candy",
    category: "F&B",
    kind: "pouch",
    color: "#d97b2f",
    size: "100g",
    price: "RM 12.90",
    description: "A sweet, gently warming candy with the bright finish of local black pepper.",
    details:
      "A pocket-sized treat balancing gentle sweetness with the distinctive warmth of locally grown black pepper. Individually wrapped for sharing or enjoying on the go.",
    highlights: ["Made with Kedah black pepper", "Individually wrapped", "Convenient travel pouch"],
    howToUse: "Enjoy one piece whenever you want a sweet treat with a warming pepper finish.",
    image: "/images/products/blackpepper-candy.jpg",
    imageAlt: "Piperine black pepper candy pouch",
    featured: true,
  },
  {
    name: "Pepper Honey",
    category: "F&B",
    kind: "jar",
    color: "#bd7428",
    size: "300g",
    price: "RM 28.90",
    description: "Golden honey infused with an aromatic pepper warmth for drinks and breakfast.",
    details:
      "Smooth golden honey infused with aromatic black pepper for a layered sweet-and-warm flavour. A versatile pantry companion for both drinks and food.",
    highlights: ["Aromatic pepper infusion", "Versatile pantry staple", "Rich golden texture"],
    howToUse: "Stir into warm water or tea, drizzle over toast, or pair with breakfast dishes.",
    image: "/images/products/blackpepper-honey.jpg",
    imageAlt: "Piperine black pepper honey jar",
  },
  {
    name: "Herbal Tea",
    category: "F&B",
    kind: "pouch",
    color: "#667c43",
    size: "20 sachets",
    price: "RM 18.90",
    description: "A soothing herbal infusion made for a calm and comforting daily ritual.",
    details:
      "A fragrant herbal tea made with pepper leaves and selected botanicals. Each sachet is portioned for an easy, comforting cup at home or at work.",
    highlights: ["20 convenient sachets", "Naturally aromatic", "Caffeine-free herbal ritual"],
    howToUse: "Steep one sachet in hot water for 3–5 minutes. Enjoy warm, with honey if preferred.",
    image: "/images/products/herbal-tea.jpg",
    imageAlt: "Piperine black pepper tea box",
    featured: true,
  },
  {
    name: "Essential Oil",
    category: "Personal Care",
    kind: "bottle",
    color: "#536d3e",
    size: "15ml",
    price: "RM 24.90",
    description: "A concentrated, earthy essential oil with a warm and grounding aroma.",
    details:
      "A concentrated aromatic oil capturing black pepper’s warm, woody character. Created for carefully diluted use in personal aromatherapy routines.",
    highlights: [
      "Concentrated botanical aroma",
      "Warm and grounding profile",
      "Compact amber bottle",
    ],
    howToUse:
      "Dilute with a suitable carrier oil before topical use or add a few drops to a compatible diffuser. Do not use undiluted.",
    image: "/images/products/blackpepper-essential-oil.jpg",
    imageAlt: "Piperine black pepper essential oil dropper bottle",
  },
  {
    name: "Body Scrub",
    category: "Personal Care",
    kind: "jar",
    color: "#a9704f",
    size: "250g",
    price: "RM 32.90",
    description: "A rich exfoliating scrub that leaves skin smooth, refreshed and softly scented.",
    details:
      "A textured body polish combining botanical ingredients with a subtle black pepper warmth. Designed to support a smooth, refreshed body-care routine.",
    highlights: ["Gentle physical exfoliation", "Botanical body care", "Warm aromatic finish"],
    howToUse:
      "Massage a small amount onto damp body skin in circular motions, then rinse thoroughly. Use 1–2 times weekly.",
    image: "/images/products/blackpepper-body-scrub.jpg",
    imageAlt: "Piperine black pepper body scrub jar",
    featured: true,
  },
  {
    name: "Massage Oil",
    category: "Personal Care",
    kind: "bottle",
    color: "#d0a33c",
    size: "300ml",
    price: "RM 26.90",
    description: "A warming botanical massage blend designed for a relaxing body-care routine.",
    details:
      "A ready-to-use botanical massage blend with the comforting aroma of black pepper. Its smooth glide makes it suitable for focused or full-body massage.",
    highlights: ["Ready-to-use massage blend", "Smooth, warming glide", "Botanical aroma"],
    howToUse:
      "Warm a small amount between the palms and massage gently onto the body. External use only.",
    image: "/images/products/blackpepper-massage-oil.jpg",
    imageAlt: "Piperine black pepper massage oil bottle",
  },
  {
    name: "Botanical Soft Soap",
    category: "Personal Care",
    kind: "jar",
    color: "#87976d",
    size: "50ml",
    price: "RM 22.90",
    description:
      "A gentle botanical soft soap created to cleanse while leaving skin feeling nourished.",
    details:
      "A creamy botanical cleanser inspired by the leaves and berries of the pepper plant. Its gentle lather refreshes the skin while supporting a soft, comfortable finish.",
    highlights: [
      "Gentle daily cleansing",
      "Botanical-inspired formula",
      "Soft and nourishing finish",
    ],
    howToUse:
      "Massage a small amount onto damp skin to create a light lather, then rinse thoroughly. External use only.",
    image: "/images/products/botanical-soft-soap.jpg",
    imageAlt: "Piperine botanical soft soap jar with product box",
  },
  {
    name: "Slimming Gel",
    category: "Healthcare",
    kind: "jar",
    color: "#4d8870",
    size: "150ml",
    price: "RM 39.90",
    description: "A lightweight warming gel created to complement massage and an active lifestyle.",
    details:
      "A fast-spreading body gel with a warming botanical sensation. Made to complement targeted massage as part of a consistent active-lifestyle routine.",
    highlights: [
      "Lightweight gel texture",
      "Warming massage sensation",
      "Easy targeted application",
    ],
    howToUse:
      "Apply a small amount to the desired body area and massage until absorbed. Wash hands after use.",
    image: "/images/products/blackpepper-slimming-gel.jpg",
    imageAlt: "Piperine black pepper slimming gel tube with product box",
  },
  {
    name: "Herbal Cough Relief",
    category: "Healthcare",
    kind: "bottle",
    color: "#8f5034",
    size: "120ml",
    price: "RM 22.90",
    description: "A traditional herbal blend with black pepper warmth for everyday throat comfort.",
    details:
      "A traditional-style herbal preparation pairing selected botanicals with black pepper’s distinctive warmth for a soothing everyday routine.",
    highlights: [
      "Traditional herbal blend",
      "Convenient measured bottle",
      "Warm botanical profile",
    ],
    howToUse:
      "Follow the serving directions printed on the product label. Consult a healthcare professional if symptoms persist.",
    image: "/images/products/blackpepper-cough-medicine.jpg",
    imageAlt: "Piperine cough medicine bottle with product box",
  },
  {
    name: "Pocket Pepper Spray",
    category: "Safety",
    kind: "spray",
    color: "#b94a34",
    size: "100ml",
    price: "RM 29.90",
    description: "A compact personal-safety spray made to travel discreetly wherever you go.",
    details:
      "A compact personal-safety format designed for convenient carrying and quick access. Its pocket-sized body fits easily in a bag or attached carry pouch.",
    highlights: ["Compact 20ml format", "Portable everyday design", "Quick-access spray top"],
    howToUse:
      "Read all label instructions before carrying. Use only where lawful and strictly for personal safety in an emergency.",
    image: "/images/products/blackpepper-spray.jpg",
    imageAlt: "Piperine black pepper spray bottle",
    featured: true,
  },
];

const Icon = ({
  name,
}: {
  name:
    | "bag"
    | "arrow"
    | "menu"
    | "close"
    | "instagram"
    | "tiktok"
    | "whatsapp"
    | "threads"
    | "leaf"
    | "heart"
    | "search"
    | "user";
}) => {
  const paths = {
    bag: (
      <>
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" />
      </>
    ),
    tiktok: (
      <>
        <path d="M14 4v10a4 4 0 1 1-4-4" />
        <path d="M14 4c.5 3 2.2 4.5 5 5" />
      </>
    ),
    whatsapp: (
      <>
        <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5Z" />
        <path d="M9 8.5c.4 3 2 4.5 5 5" />
      </>
    ),
    threads: (
      <>
        <path d="M8 15c.6 2.5 5.6 3 7.5.4 2.3-3.2-.6-6.7-3.7-5.9-3.6.9-2.7 4.6.1 4.7 4.2.2 6.3-4.7 3.4-7.5-2.4-2.3-7.8-1.7-9.3 2.7-1.8 5.4 2 10.6 6.8 10.6 5.1 0 8.2-3.4 7.4-8.4" />
      </>
    ),
    leaf: (
      <>
        <path d="M19 4C12 4 6 7 5 13c-.5 3 1 5 4 5 6-1 9-7 10-14Z" />
        <path d="M5 20c2-5 5-8 10-11" />
      </>
    ),
    heart: (
      <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
};

function ProductVisual({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div
      className={`product-visual ${product.kind} ${large ? "large" : ""}`}
      style={{ "--product": product.color } as React.CSSProperties}
    >
      <div className="pack-cap" />
      <div className="pack-body">
        <div className="pack-brand">PIPERINE</div>
        <div className="pack-line" />
        <div className="pack-name">{product.name}</div>
        <div className="pack-pepper">
          •••
          <br />
          •••••
        </div>
        <div className="pack-size">{product.size}</div>
      </div>
    </div>
  );
}

function ProductMedia({ product }: { product: Product }) {
  const [hovered, setHovered] = useState(false);
  const [vaError, setVaError] = useState(false);

  if (!product.image) return <ProductVisual product={product} />;

  const vaImage = getProductValueAdded(product.name).valueAddedImage;
  const activeSrc = hovered && vaImage && !vaError ? vaImage : product.image;

  return (
    <div
      className="product-photo"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={activeSrc}
        alt={hovered && vaImage ? `${product.name} value added` : product.imageAlt || product.name}
        onError={() => {
          if (hovered) setVaError(true);
        }}
        loading="lazy"
      />
      <span className="real-photo-label">
        {hovered && vaImage && !vaError ? "Value-added view" : "Real product view"}
      </span>
      {product.photoCredit && <small>Photo: {product.photoCredit} / Unsplash</small>}
    </div>
  );
}

const productKeywords: Record<string, string[]> = {
  "Pepper Candy": ["candy", "sweet", "snack", "travel", "warming", "gift", "gula", "manis"],
  "Pepper Honey": ["honey", "breakfast", "drink", "tea", "sweet", "throat", "madu", "tekak"],
  "Herbal Tea": ["tea", "calm", "drink", "relax", "caffeine free", "herbal", "teh", "tenang", "daun"],
  "Essential Oil": ["aroma", "diffuser", "essential oil", "grounding", "relax", "minyak pati", "wangi"],
  "Body Scrub": ["scrub", "exfoliate", "rough skin", "smooth", "body care", "skrub", "kulit", "daki"],
  "Massage Oil": ["massage", "muscle", "relax", "body", "warming", "oil", "urut", "lenguh", "sakit badan"],
  "Botanical Soft Soap": ["soap", "cleanse", "wash", "gentle", "skin", "daily", "sabun", "mandi", "kulit"],
  "Slimming Gel": ["gel", "active", "massage", "warming", "body", "fitness", "kurus", "lemak", "panas"],
  "Herbal Cough Relief": ["cough", "throat", "herbal", "comfort", "wellness", "batuk", "tekak", "selsema"],
  "Pocket Pepper Spray": ["safety", "protection", "travel", "spray", "emergency", "keselamatan", "bahaya"],
};

function findRecommendations(query: string) {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1);

  return products
    .map((product) => {
      const searchable = [
        product.name,
        product.category,
        product.description,
        product.details,
        product.highlights.join(" "),
        ...(productKeywords[product.name] || []),
      ]
        .join(" ")
        .toLowerCase();
      const score = terms.reduce(
        (total, term) =>
          total +
          (searchable.includes(term) ? (product.name.toLowerCase().includes(term) ? 3 : 1) : 0),
        0,
      );
      return { product, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ product }) => product);
}

function ProductFinder({
  onBack,
  onChoose,
}: {
  onBack: () => void;
  onChoose: (product: Product) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Tell me what you need help with—for example relaxation, gentle cleansing, throat comfort, a warming drink, or personal safety.",
    },
  ]);
  const [recommended, setRecommended] = useState<Product[]>([]);

  const searchResults = useMemo(
    () => (searchQuery.trim() ? findRecommendations(searchQuery) : products),
    [searchQuery],
  );

  const submitChat = (event: React.FormEvent) => {
    event.preventDefault();
    const request = chatInput.trim();
    if (!request) return;
    const matches = findRecommendations(request).slice(0, 3);
    setRecommended(matches);
    setMessages((current) => [
      ...current,
      { from: "customer", text: request },
      {
        from: "bot",
        text: matches.length
          ? `Based on your needs, I recommend ${matches.map((product) => product.name).join(", ")}. Review the usage guidance before choosing.`
          : "I could not find a close match yet. Try a keyword such as tea, massage, skin, cough, aroma, sweet, or safety.",
      },
    ]);
    setChatInput("");
  };

  return (
    <section className="finder-page">
      <div className="finder-hero">
        <button className="finder-back" onClick={onBack}>
          ← Back to Piperine
        </button>
        <p className="eyebrow">Personal product guidance</p>
        <h1>
          Find your
          <br />
          <em>Piperine match.</em>
        </h1>
        <p>
          Search by keyword or describe your routine to receive suitable catalogue suggestions.
          Recommendations are general product guidance, not medical advice.
        </p>
      </div>

      <div className="finder-tools">
        <section className="keyword-search" aria-labelledby="keyword-search-title">
          <span>01 · Keyword search</span>
          <h2 id="keyword-search-title">What are you looking for?</h2>
          <label>
            <span className="sr-only">Search products by keyword</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Try “relax”, “tea”, “skin” or “safety”"
            />
          </label>
          <p>{searchResults.length} matching products</p>
          <div className="finder-results">
            {searchResults.map((product) => (
              <button key={product.name} onClick={() => onChoose(product)}>
                <ProductMedia product={product} />
                <span>
                  <small>{product.category}</small>
                  <strong>{product.name}</strong>
                  <em>{product.price}</em>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="recommendation-chat" aria-labelledby="recommendation-chat-title">
          <span>02 · Product advisor</span>
          <h2 id="recommendation-chat-title">Tell us what you need.</h2>
          <div className="chat-window" aria-live="polite">
            {messages.map((message, index) => (
              <p className={message.from} key={`${message.from}-${index}`}>
                <small>{message.from === "bot" ? "Piperine advisor" : "You"}</small>
                {message.text}
              </p>
            ))}
          </div>
          <form onSubmit={submitChat}>
            <textarea
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="I need something for..."
              rows={3}
            />
            <button className="primary-btn" type="submit">
              Get recommendations <Icon name="arrow" />
            </button>
          </form>
          {recommended.length > 0 && (
            <div className="chat-recommendations">
              {recommended.map((product) => (
                <button key={product.name} onClick={() => onChoose(product)}>
                  <strong>{product.name}</strong>
                  <span>
                    {product.size} · {product.price}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

function AdminView() {
  const { openStore } = useCart();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (pathname === "/admin/dashboard") {
    return (
      <AdminRoute>
        <AdminDashboard
          onLogout={() => {
            openStore();
            setPathname("/");
          }}
        />
      </AdminRoute>
    );
  }

  return (
    <AdminLogin
      onLoginSuccess={() => {
        setPathname("/admin/dashboard");
      }}
    />
  );
}

function StorefrontView() {
  const {
    cart,
    totalItems,
    addToCart: addItemToContextCart,
    openCart,
    openAdmin,
    viewMode,
  } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState<ActivePageView>(() => {
    if (window.location.hash === "#education") return "education";
    if (window.location.hash === "#company-profile") return "company-profile";
    return "store";
  });
  const [activeCategory, setActiveCategory] = useState("All");
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("piperine-wishlist") || "[]");
    } catch {
      return [];
    }
  });
  const [shoppingPanel, setShoppingPanel] = useState<"wishlist" | null>(null);
  const [productVideos, setProductVideos] = useState<Record<string, string>>({});
  const [messageSent, setMessageSent] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    const slug = new URLSearchParams(window.location.search).get("product");
    return slug ? products.find((p) => toProductSlug(p.name) === slug) || null : null;
  });
  const [finderOpen, setFinderOpen] = useState(window.location.hash === "#product-finder");

  // Piperine Circle (Loyal Customer) State
  const [isCircleOpen, setIsCircleOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerBirthday, setCustomerBirthday] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [activeInfoPage, setActiveInfoPage] = useState<InfoPageKey | null>(null);

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(() => {
    try {
      const saved = localStorage.getItem("piperine-current-customer");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authFeedback, setAuthFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Sync browser URL with selected product modal
  const openProductBrowserDetail = (product: Product) => {
    setSelectedProduct(product);
    const url = new URL(window.location.href);
    url.searchParams.set("product", toProductSlug(product.name));
    window.history.pushState({}, "", url.toString());
  };

  const closeProductBrowserDetail = () => {
    setSelectedProduct(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("product");
    window.history.pushState({}, "", url.toString());
  };

  useEffect(() => {
    const syncProductFromUrl = () => {
      const slug = new URLSearchParams(window.location.search).get("product");
      if (!slug) {
        setSelectedProduct(null);
        return;
      }
      const match = products.find((p) => toProductSlug(p.name) === slug);
      setSelectedProduct(match || null);
    };
    window.addEventListener("popstate", syncProductFromUrl);
    return () => window.removeEventListener("popstate", syncProductFromUrl);
  }, []);

  const openAuthModal = (mode: "login" | "register" = "login") => {
    setAuthMode(mode);
    setAuthFeedback(null);
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
    setAuthModalOpen(true);
  };

  const handleCustomerAuthSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = authEmail.trim().toLowerCase();
    const password = authPassword.trim();
    const name = authName.trim();

    if (!email || !password || (authMode === "register" && !name)) {
      setAuthFeedback({ type: "error", text: "Please fill in all required fields." });
      return;
    }

    try {
      const users = JSON.parse(
        localStorage.getItem("piperine-customer-accounts") || "[]",
      ) as CustomerAccount[];

      if (authMode === "register") {
        if (users.some((u) => u.email === email)) {
          setAuthFeedback({
            type: "error",
            text: "An account with this email already exists. Please sign in.",
          });
          return;
        }
        const newAccount: CustomerAccount = { name, email, password };
        localStorage.setItem("piperine-customer-accounts", JSON.stringify([...users, newAccount]));
        const sessionUser = { name, email };
        localStorage.setItem("piperine-current-customer", JSON.stringify(sessionUser));
        setCurrentUser(sessionUser);
        setAuthFeedback({ type: "success", text: `Welcome to Piperine, ${name}!` });
        window.setTimeout(() => setAuthModalOpen(false), 700);
      } else {
        const matched = users.find((u) => u.email === email && u.password === password);
        if (!matched) {
          setAuthFeedback({
            type: "error",
            text: "Invalid email or password. You can also continue shopping without an account.",
          });
          return;
        }
        const sessionUser = { name: matched.name, email: matched.email };
        localStorage.setItem("piperine-current-customer", JSON.stringify(sessionUser));
        setCurrentUser(sessionUser);
        setAuthFeedback({ type: "success", text: `Welcome back, ${matched.name}!` });
        window.setTimeout(() => setAuthModalOpen(false), 700);
      }
    } catch {
      setAuthFeedback({ type: "error", text: "Something went wrong. Please try again." });
    }
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem("piperine-current-customer");
    setCurrentUser(null);
  };

  const handleOpenCircle = () => {
    setStatusMessage(null);
    setIsCircleOpen(true);
  };

  const handleJoinCircleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = customerName.trim();
    const email = customerEmail.trim().toLowerCase();
    const phone = customerPhone.trim();
    const birthday = customerBirthday.trim();

    if (!name || !email || !phone || !birthday) {
      setStatusMessage({
        type: "error",
        text: "Please enter your name, phone number, birthday date, and email address.",
      });
      return;
    }

    const birthYear = Number(birthday.split("-")[0]);
    if (Number.isNaN(birthYear) || birthYear < 1995 || birthYear > 2026) {
      setStatusMessage({
        type: "error",
        text: "Please select a birthday year between 1995 and 2026.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from("loyal_customers")
        .insert([{ name, email, phone, birthday }]);

      if (error) {
        if (error.code === "23505") {
          setStatusMessage({
            type: "error",
            text: "This email is already registered in the Piperine Circle.",
          });
        } else {
          setStatusMessage({
            type: "error",
            text: "Could not complete registration: " + error.message,
          });
        }
        return;
      }

      setStatusMessage({
        type: "success",
        text: "Welcome to the Piperine Circle! Your birthday and details have been saved.",
      });
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerBirthday("");
    } catch {
      setStatusMessage({
        type: "error",
        text: "Could not complete registration. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(
    () =>
      activeCategory === "All"
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory],
  );
  const featured = products.filter((product) => product.featured);
  const wishlistItems = products.filter((product) => wishlist.includes(product.name));

  const cartQuantityMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[item.name] = item.quantity;
    }
    return map;
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("piperine-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (!selectedProduct) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProductBrowserDetail();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedProduct]);

  useEffect(() => {
    if (!shoppingPanel) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShoppingPanel(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [shoppingPanel]);

  useEffect(() => {
    if (!activeInfoPage && !authModalOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveInfoPage(null);
        setAuthModalOpen(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeInfoPage, authModalOpen]);

  useEffect(() => {
    const syncPage = () => {
      setFinderOpen(window.location.hash === "#product-finder");
      if (window.location.hash === "#education") {
        setActivePage("education");
      } else if (window.location.hash === "#company-profile") {
        setActivePage("company-profile");
      } else {
        setActivePage("store");
      }
    };
    window.addEventListener("hashchange", syncPage);
    return () => window.removeEventListener("hashchange", syncPage);
  }, []);

  const openFinder = () => {
    window.location.hash = "product-finder";
    setActivePage("store");
    setFinderOpen(true);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSpecialPage = (page: ActivePageView) => {
    setFinderOpen(false);
    setActivePage(page);
    setMenuOpen(false);
    window.history.pushState(null, "", page === "store" ? "#home" : `#${page}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const returnHome = (sectionId = "home") => {
    setFinderOpen(false);
    setActivePage("store");
    window.history.pushState(null, "", `#${sectionId}`);
    window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" }), 0);
  };

  const scrollTo = (id: string) => {
    if (finderOpen || activePage !== "store") {
      returnHome(id);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const addProductVideo = (slot: string, file?: File) => {
    if (!file) return;
    setProductVideos((current) => {
      if (current[slot]) URL.revokeObjectURL(current[slot]);
      return { ...current, [slot]: URL.createObjectURL(file) };
    });
  };

  const handleAddToCart = (product: Product, shouldOpenDrawer = true) => {
    const numericPrice = Number(product.price.replace(/[^\d.]/g, "")) || 0;
    addItemToContextCart({
      id: product.name.toLowerCase().replace(/\s+/g, "-"),
      name: product.name,
      price: numericPrice,
      image: product.image,
      category: product.category,
      size: product.size,
    });

    if (shouldOpenDrawer) openCart();
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((current) =>
      current.includes(product.name)
        ? current.filter((name) => name !== product.name)
        : [...current, product.name],
    );
  };

  if (viewMode === "admin") {
    return (
      <>
        <AdminView />
        <CartDrawer
          adminPath="/admin"
          onNavigate={(path) => {
            if (path === "/admin") openAdmin();
          }}
          onBrowseCatalogue={() => scrollTo("catalogue")}
        />
      </>
    );
  }

  return (
    <>
      <main>
        <header className="nav-shell">
          <button
            className="brand brand-button"
            onClick={() => returnHome()}
            aria-label="Piperine home"
          >
            <span className="brand-mark brand-logo">
              <img src="/images/piperine-logo.png" alt="" />
            </span>
            <span className="brand-lockup">
              <b>PIPERINE</b>
              <small>PRECISION HEALING THROUGH PIPERINE</small>
            </span>
          </button>
          <nav className={menuOpen ? "nav-links open" : "nav-links"} aria-label="Main navigation">
            {[
              { label: "Home", id: "home" },
              { label: "Featured", id: "featured" },
              { label: "Catalogue", id: "catalogue" },
              { label: "Education", id: "education" },
              { label: "CO Profile", id: "company-profile" },
              { label: "Reviews", id: "reviews" },
              { label: "Contact", id: "contact" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === "education") {
                    openSpecialPage("education");
                  } else if (item.id === "company-profile") {
                    openSpecialPage("company-profile");
                  } else {
                    scrollTo(item.id);
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="nav-actions">
            {currentUser ? (
              <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#123524",
                    maxWidth: "110px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={`Signed in as ${currentUser.email}`}
                >
                  Hi, {currentUser.name.split(" ")[0]}
                </span>
                <button
                  type="button"
                  onClick={handleCustomerLogout}
                  style={{
                    fontSize: "0.75rem",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    border: "1px solid rgba(18,53,36,0.25)",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                aria-label="Optional customer sign in or register"
                title="Sign in or register (optional)"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: "1px solid rgba(18,53,36,0.25)",
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                <span style={{ width: "16px", height: "16px", display: "inline-flex" }}>
                  <Icon name="user" />
                </span>
                <span>Sign in</span>
              </button>
            )}

            <button
              className="nav-icon-button finder-icon-button"
              onClick={openFinder}
              aria-label="Open product recommendations and search"
              title="Product recommendations"
            >
              <span
                aria-label="Search products"
                className="p-2 rounded-full border border-stone-300 hover:bg-stone-100 transition inline-flex"
              >
                <Icon name="search" />
              </span>
            </button>
            <button
              className="nav-icon-button wishlist-button"
              aria-label={`${wishlist.length} products in wishlist`}
              onClick={() => setShoppingPanel("wishlist")}
            >
              <Icon name="heart" />
              {wishlist.length > 0 && <span>{wishlist.length}</span>}
            </button>
            <button
              className="cart-button"
              aria-label={`${totalItems} items in cart`}
              onClick={openCart}
            >
              <Icon name="bag" />
              <span>{totalItems}</span>
            </button>
            <button
              className="menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </header>

        {shoppingPanel === "wishlist" && (
          <div
            className="shopping-panel-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShoppingPanel(null);
            }}
          >
            <aside
              className="shopping-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="shopping-panel-title"
            >
              <div className="shopping-panel-header">
                <div>
                  <p className="eyebrow">Saved items</p>
                  <h2 id="shopping-panel-title">Wishlist</h2>
                </div>
                <button onClick={() => setShoppingPanel(null)} aria-label="Close panel">
                  <Icon name="close" />
                </button>
              </div>

              <div className="shopping-panel-items">
                {wishlistItems.length === 0 ? (
                  <div className="shopping-empty">
                    <Icon name="heart" />
                    <h3>No saved products yet.</h3>
                    <p>Browse the catalogue and save your favourites.</p>
                    <button
                      className="primary-btn"
                      onClick={() => {
                        setShoppingPanel(null);
                        scrollTo("catalogue");
                      }}
                    >
                      Browse catalogue <Icon name="arrow" />
                    </button>
                  </div>
                ) : (
                  wishlistItems.map((product) => (
                    <article className="shopping-line-item" key={product.name}>
                      <div className="shopping-line-media">
                        <ProductMedia product={product} />
                      </div>
                      <div>
                        <small>{product.category}</small>
                        <h3>{product.name}</h3>
                        <strong>{product.price}</strong>
                        <button
                          className="move-to-cart"
                          onClick={() => {
                            handleAddToCart(product, true);
                            toggleWishlist(product);
                            setShoppingPanel(null);
                          }}
                        >
                          Move to bag
                        </button>
                      </div>
                      <button
                        className="line-remove"
                        onClick={() => toggleWishlist(product)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Icon name="close" />
                      </button>
                    </article>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}

        {activePage === "education" ? (
          <EducationPage
            onBack={() => returnHome("home")}
            onExploreCatalogue={() => returnHome("catalogue")}
          />
        ) : activePage === "company-profile" ? (
          <CompanyProfilePage
            onBack={() => returnHome("home")}
            onExploreCatalogue={() => returnHome("catalogue")}
            onContact={() => returnHome("contact")}
          />
        ) : (
          <>
            {finderOpen ? (
              <ProductFinder
                onBack={() => returnHome()}
                onChoose={(product) => {
                  returnHome("catalogue");
                  openProductBrowserDetail(product);
                }}
              />
            ) : (
              <>
                <section id="home" className="hero">
                  <div className="hero-spice spice-a">
                    ● · ●<br />· ● ● ·
                  </div>
                  <div className="hero-spice spice-b">
                    ●<br />· ●
                  </div>
                  <div className="hero-copy">
                    <p className="eyebrow">Botanical wellness · Kuala Nerang, Kedah</p>
                    <h1>
                      Precision healing.
                      <br />
                      <em>Powered by piperine.</em>
                    </h1>
                    <p className="hero-intro">
                      Discover purposeful everyday wellness made with locally grown black pepper. From
                      nourishing pantry staples to personal care, Piperine brings the precision of nature
                      into every ritual.
                    </p>
                    <div className="hero-actions">
                      <button className="primary-btn" onClick={() => scrollTo("catalogue")}>
                        Explore catalogue <Icon name="arrow" />
                      </button>
                      <button className="text-btn" onClick={() => openSpecialPage("education")}>
                        Pepper Education
                      </button>
                    </div>
                    <div className="hero-meta">
                      <div>
                        <strong>100%</strong>
                        <span>Locally sourced</span>
                      </div>
                      <div>
                        <strong>4</strong>
                        <span>Product families</span>
                      </div>
                      <div>
                        <strong>Worldwide</strong>
                        <span>Delivery</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="hero-stage"
                    aria-label="Featured Piperine products"
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      minHeight: "460px",
                    }}
                  >
                    <div
                      className="hero-stage"
                      aria-label="Featured Piperine products"
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        minHeight: "520px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        className="hero-photo-collage"
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          maxWidth: "none",
                          maxHeight: "none",
                          margin: 0,
                          padding: 0,
                          borderRadius: 0,
                        }}
                      >
                        <img
                          src="/images/products/hero/product_image_homepage.jpg"
                          alt="Piperine Blackpepper Candy"
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            maxWidth: "none",
                            maxHeight: "none",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <button className="scroll-cue" onClick={() => scrollTo("categories")}>
                    <span>Scroll to discover</span>
                    <i />
                  </button>
                </section>

                <aside className="social-rail" aria-label="Social media links">
                  <span>Follow the harvest</span>
                  <a
                    href="https://www.instagram.com/piperine.world?jplx=a3NrYW51MjBzYmlj"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                  >
                    <Icon name="instagram" />
                  </a>
                  <a
                    href="https://tiktok.com/@piperine.world"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="TikTok"
                  >
                    <Icon name="tiktok" />
                  </a>
                  <a
                    className="wa"
                    href="https://wa.me/601127426615"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                  >
                    <Icon name="whatsapp" />
                  </a>
                  <a
                    href="https://www.threads.com/@piperine.world"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Threads"
                  >
                    <Icon name="threads" />
                  </a>
                </aside>

                <button
                  className="spice-scroll-card"
                  onClick={() => openSpecialPage("education")}
                  aria-label="Learn about Piper nigrum leaves and peppercorns"
                >
                  <span className="spice-image">
                    <img
                      src="/images/black-pepper-spice-transparent.png"
                      alt="Fresh green pepper berries beside dried black peppercorns"
                    />
                  </span>
                </button>

                <section id="categories" className="categories section-pad">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">More than a spice</p>
                      <h2>
                        Made for every
                        <br />
                        part of your day.
                      </h2>
                    </div>
                    <p>
                      From morning tea to nightly rituals, the warmth of Kuala Nerang black pepper finds a
                      natural place in everyday life.
                    </p>
                  </div>
                  <div className="category-grid">
                    {categories.map((category, index) => (
                      <button
                        className={`category-card cat-${index + 1}`}
                        key={category.name}
                        onClick={() => {
                          setActiveCategory(category.name);
                          scrollTo("catalogue");
                        }}
                      >
                        <span>{category.number}</span>
                        <div className="category-art">
                          {index === 0 && (
                            <>
                              <i className="cup" />
                              <b className="steam">∿</b>
                            </>
                          )}
                          {index === 1 && <ProductVisual product={products[3]} />}
                          {index === 2 && (
                            <>
                              <i className="mortar" />
                              <b className="herb">⌁</b>
                            </>
                          )}
                          {index === 3 && <ProductVisual product={products[9]} />}
                        </div>
                        <h3>{category.name}</h3>
                        <p>{category.description}</p>
                        <i className="round-arrow">
                          <Icon name="arrow" />
                        </i>
                      </button>
                    ))}
                  </div>
                </section>

                <section id="featured" className="featured">
                  <div className="featured-title">
                    <p className="eyebrow">The local favourites</p>
                    <h2>
                      Meet our
                      <br />
                      <em>best sellers.</em>
                    </h2>
                    <p>Thoughtfully made in small batches using our homegrown black pepper.</p>
                    <button className="text-btn" onClick={() => scrollTo("catalogue")}>
                      View all products <Icon name="arrow" />
                    </button>
                  </div>
                  <div className="marquee-window">
                    <div className="product-marquee">
                      {[...featured, ...featured].map((product, index) => (
                        <article className="feature-card" key={`${product.name}-${index}`}>
                          <span className="product-tag">{product.category}</span>
                          <a
                            href={`?product=${toProductSlug(product.name)}`}
                            onClick={(e) => {
                              e.preventDefault();
                              openProductBrowserDetail(product);
                            }}
                            style={{ textDecoration: "none", color: "inherit" }}
                          >
                            <div className="feature-art">
                              <strong className="feature-price">{product.price}</strong>
                              <ProductMedia product={product} />
                            </div>
                          </a>
                          <div className="feature-info">
                            <div>
                              <h3>
                                <a
                                  href={`?product=${toProductSlug(product.name)}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    openProductBrowserDetail(product);
                                  }}
                                  style={{ textDecoration: "none", color: "inherit" }}
                                >
                                  {product.name}
                                </a>
                              </h3>
                              <p>
                                {product.size} · {product.price}
                              </p>
                            </div>
                            <div className="feature-card-actions">
                              <button
                                className={wishlist.includes(product.name) ? "active" : ""}
                                onClick={() => toggleWishlist(product)}
                                aria-label={`${wishlist.includes(product.name) ? "Remove" : "Add"} ${product.name} ${wishlist.includes(product.name) ? "from" : "to"} wishlist`}
                              >
                                <Icon name="heart" />
                              </button>
                              <button
                                onClick={() => handleAddToCart(product, true)}
                                aria-label={`Add ${product.name} to cart${cartQuantityMap[product.name] ? ` (${cartQuantityMap[product.name]} in cart)` : ""}`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                    <p className="drag-note">Products move automatically · hover to pause</p>
                  </div>
                </section>

                <VideoGallery />

                <section id="reviews" className="reviews section-pad">
                  <div className="reviews-heading">
                    <div>
                      <p className="eyebrow">Customer voices</p>
                      <h2>
                        Everyday rituals,
                        <br />
                        <em>shared by our community.</em>
                      </h2>
                    </div>
                    <p>
                      Feedback from customers who have made Piperine part of their pantry, personal-care,
                      and wellbeing routines.
                    </p>
                  </div>
                  <div className="review-grid">
                    {[
                      {
                        quote:
                          "The pepper honey has become my favourite addition to warm drinks. It is smooth, aromatic, and gently warming.",
                        customer: "Aina R.",
                        detail: "Returning customer · Kedah",
                      },
                      {
                        quote:
                          "I enjoy the massage oil after a long day. The texture glides well and the botanical aroma feels comforting.",
                        customer: "Mei L.",
                        detail: "Personal Care customer · Penang",
                      },
                      {
                        quote:
                          "The pepper candy is easy to carry and has a lovely balance of sweetness and warmth. I always keep a pouch nearby.",
                        customer: "Hafiz M.",
                        detail: "F&B customer · Selangor",
                      },
                    ].map((review, index) => (
                      <article key={review.customer}>
                        <span>0{index + 1}</span>
                        <div className="review-stars" aria-label="Five out of five stars">
                          ★ ★ ★ ★ ★
                        </div>
                        <blockquote>“{review.quote}”</blockquote>
                        <strong>{review.customer}</strong>
                        <small>{review.detail}</small>
                      </article>
                    ))}
                  </div>
                  <div className="loyalty-panel">
                    <div>
                      <p className="eyebrow">For our loyal customers</p>
                      <h3>
                        Welcome to the
                        <br />
                        Piperine Circle.
                      </h3>
                    </div>
                    <p>
                      Returning customers can enjoy early access to new small-batch releases, members-only
                      bundles, and thoughtful rewards on selected purchases.
                    </p>
                    <div className="loyalty-benefits">
                      <span>
                        <b>01</b> Early product access
                      </span>
                      <span>
                        <b>02</b> Members-only bundles
                      </span>
                      <span>
                        <b>03</b> Birthday rewards
                      </span>
                    </div>
                    <button className="primary-btn" onClick={handleOpenCircle}>
                      Join the Circle <Icon name="arrow" />
                    </button>
                  </div>
                </section>

                <section id="catalogue" className="shop section-pad">
                  <div className="catalogue-breadcrumb">
                    Piperine / E-catalogue / {activeCategory === "All" ? "All products" : activeCategory}
                  </div>
                  <div className="filters catalogue-filters" aria-label="Product catalogue categories">
                    {["All", ...categories.map((category) => category.name)].map((category) => (
                      <button
                        key={category}
                        className={activeCategory === category ? "active" : ""}
                        onClick={() => setActiveCategory(category)}
                      >
                        {category === "All" ? "All products" : category}
                      </button>
                    ))}
                  </div>
                  <div className="catalogue-hero">
                    <h2>{catalogueContent[activeCategory].title}</h2>
                    <p>{catalogueContent[activeCategory].subtitle}</p>
                  </div>
                  <div className="catalogue-collection-note">
                    <span>The {activeCategory === "All" ? "complete" : activeCategory} collection</span>
                    <p>{catalogueContent[activeCategory].collection}</p>
                  </div>
                  <div className="catalogue-list">
                    {filtered.map((product, index) => (
                      <article className="catalogue-product" key={product.name}>
                        <div className="catalogue-product-media">
                          <strong>{product.price}</strong>
                          {productVideos[product.name] ? (
                            <video
                              className="catalogue-product-video"
                              src={productVideos[product.name]}
                              controls
                              playsInline
                            />
                          ) : (
                            <a
                              href={`?product=${toProductSlug(product.name)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                openProductBrowserDetail(product);
                              }}
                              aria-label={`Read more about ${product.name}`}
                            >
                              <ProductMedia product={product} />
                            </a>
                          )}
                          <small>Piperine · Kuala Nerang, Kedah</small>
                          <label className="catalogue-video-upload">
                            <input
                              type="file"
                              accept="video/mp4,video/quicktime,video/webm"
                              onChange={(event) => addProductVideo(product.name, event.target.files?.[0])}
                            />
                          </label>
                        </div>
                        <div className="catalogue-product-copy">
                          <span className="catalogue-product-number">
                            {String(index + 1).padStart(2, "0")} /{" "}
                            {String(filtered.length).padStart(2, "0")}
                          </span>
                          <h3>
                            <a
                              href={`?product=${toProductSlug(product.name)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                openProductBrowserDetail(product);
                              }}
                              style={{ textDecoration: "none", color: "inherit" }}
                            >
                              {product.name}
                            </a>
                          </h3>
                          <p className="catalogue-short-description">{product.description}</p>
                          <div className="catalogue-specs">
                            <div>
                              <span>Size</span>
                              <strong>{product.size}</strong>
                            </div>
                            <div>
                              <span>Price</span>
                              <strong>{product.price}</strong>
                            </div>
                          </div>
                          <div className="catalogue-origin">
                            <h4>From the Piperine collection</h4>
                            <p>
                              Made for everyday rituals, breakfast and little moments of warmth. Click
                              below to view full product details, highlights, and usage guidance in
                              your browser.
                            </p>
                          </div>
                          <div className="catalogue-product-actions">
                            <a
                              href={`?product=${toProductSlug(product.name)}`}
                              className="primary-btn dark"
                              onClick={(e) => {
                                e.preventDefault();
                                openProductBrowserDetail(product);
                              }}
                              style={{ textDecoration: "none" }}
                            >
                              Read more &amp; explore <Icon name="arrow" />
                            </a>
                            <button
                              className="catalogue-quick-add"
                              onClick={() => handleAddToCart(product, true)}
                            >
                              Add to bag
                            </button>
                            <button
                              className={`catalogue-wishlist ${wishlist.includes(product.name) ? "active" : ""}`}
                              onClick={() => toggleWishlist(product)}
                              aria-label={`${wishlist.includes(product.name) ? "Remove" : "Add"} ${product.name} ${wishlist.includes(product.name) ? "from" : "to"} wishlist`}
                            >
                              <Icon name="heart" />
                              {wishlist.includes(product.name) ? "Saved" : "Wishlist"}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section id="contact" className="contact">
                  <div className="contact-intro">
                    <p className="eyebrow">Let’s talk pepper</p>
                    <h2>
                      Contact
                      <br /> <em>Piperine.</em>
                    </h2>
                    <p>
                      We would love to hear from you. Connect with our team for product questions,
                      wholesale enquiries, and worldwide orders.
                    </p>
                    <div className="contact-details">
                      <a href="mailto:hellopiperine@gmail.com">hellopiperine@gmail.com</a>
                      <span>Kuala Nerang, Kedah, Malaysia</span>
                    </div>
                  </div>
                  <form
                    className="contact-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      setMessageSent(true);
                      event.currentTarget.reset();
                    }}
                  >
                    <div className="form-row">
                      <label>
                        Your name
                        <input name="name" type="text" placeholder="Full name" required />
                      </label>
                      <label>
                        Email address
                        <input name="email" type="email" placeholder="you@example.com" required />
                      </label>
                    </div>
                    <label>
                      How can we help?
                      <textarea
                        name="message"
                        rows={4}
                        placeholder="Tell us about your enquiry"
                        required
                      />
                    </label>
                    <div className="form-submit">
                      <button className="primary-btn" type="submit">
                        Send enquiry <Icon name="arrow" />
                      </button>
                      {messageSent && <p role="status">Thank you. Your enquiry has been received.</p>}
                    </div>
                  </form>
                  <div className="contact-whatsapp">
                    <span>Prefer a quick reply?</span>
                    <a href="https://wa.me/601127426615" target="_blank" rel="noreferrer">
                      Chat on WhatsApp <Icon name="arrow" />
                    </a>
                  </div>
                  <div className="contact-peppers">
                    ● · ● ·<br />· ● ● ● ·
                  </div>
                </section>
              </>
            )}
          </>
        )}

        <footer>
          <a className="brand footer-brand" href="#home" onClick={() => returnHome("home")}>
            <span className="brand-mark brand-logo">
              <img src="/images/piperine-logo.png" alt="" />
            </span>
            <span className="brand-lockup">
              <b>PIPERINE</b>
              <small>PRECISION HEALING THROUGH PIPERINE</small>
            </span>
          </a>
          <p>Precision healing through piperine.</p>

          <div
            style={{
              width: "100%",
              maxWidth: "820px",
              margin: "24px auto",
              padding: "24px 0",
              borderTop: "1px solid rgba(255,255,255,0.14)",
              borderBottom: "1px solid rgba(255,255,255,0.14)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "32px",
              textAlign: "left",
            }}
          >
            <div>
              <h4
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  marginBottom: "14px",
                  letterSpacing: "0.02em",
                }}
              >
                Customer service
              </h4>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoPage("shipping")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    International shipping &amp; deliveries
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoPage("returns")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Return policies
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoPage("faq")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo("contact")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Share your feedback
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  marginBottom: "14px",
                  letterSpacing: "0.02em",
                }}
              >
                This is Piperine
              </h4>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <li>
                  <button
                    type="button"
                    onClick={() => openSpecialPage("company-profile")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Company Profile (CO Profile)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openSpecialPage("education")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Pepper Education (Vine, Leaves &amp; Berries)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoPage("about")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    About us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoPage("terms")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Terms and conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleOpenCircle}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    Piperine Circle
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      opacity: 0.85,
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      textAlign: "left",
                    }}
                  >
                    {currentUser ? `Account (${currentUser.name})` : "Member sign in / register"}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div>
            {["Instagram", "TikTok", "WhatsApp", "Threads"].map((social) => (
              <a
                key={social}
                href={
                  social === "WhatsApp" ? "https://wa.me/" : `https://${social.toLowerCase()}.com`
                }
                target="_blank"
                rel="noreferrer"
              >
                {social}
              </a>
            ))}
          </div>
          <small>© 2026 Piperine. Rooted locally, shared globally.</small>
          <small>
            You have 14 to 30 days from the date of delivery to request a return or exchange.
            By browsing or buying from our website or store, you agree to follow these Terms and
            Conditions and any applicable local consumer laws.
          </small>
        </footer>
      </main>

      {/* Product Detail Browser Modal (?product=slug) */}
      {selectedProduct && (
        <div
          className="product-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeProductBrowserDetail();
          }}
        >
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <button
              className="modal-close"
              onClick={closeProductBrowserDetail}
              aria-label="Close product details"
            >
              <Icon name="close" />
            </button>
            <div className="modal-art">
              <span>{selectedProduct.category}</span>
              <ProductMedia product={selectedProduct} />
            </div>
            <div className="modal-content">
              <p className="eyebrow">Piperine product catalogue</p>
              <h2 id="product-modal-title">{selectedProduct.name}</h2>
              <div className="modal-product-meta">
                <span>{selectedProduct.size}</span>
                <strong>{selectedProduct.price}</strong>
              </div>
              <p className="modal-description">{selectedProduct.details}</p>
              <div className="modal-detail-block">
                <h3>Product highlights</h3>
                <ul>
                  {selectedProduct.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </div>
              <div className="modal-detail-block">
                <h3>How to use</h3>
                <p>{selectedProduct.howToUse}</p>
              </div>
              <div className="modal-actions">
                <button
                  className="primary-btn"
                  onClick={() => handleAddToCart(selectedProduct, true)}
                >
                  Add to bag <Icon name="bag" />
                </button>
                <button
                  className={`modal-wishlist ${wishlist.includes(selectedProduct.name) ? "active" : ""}`}
                  onClick={() => toggleWishlist(selectedProduct)}
                >
                  <Icon name="heart" />
                  {wishlist.includes(selectedProduct.name) ? "Saved" : "Add to wishlist"}
                </button>
                <button className="text-btn" onClick={closeProductBrowserDetail}>
                  Continue browsing
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      <CartDrawer
        adminPath="/admin"
        onNavigate={(path) => {
          if (path === "/admin") openAdmin();
        }}
        onBrowseCatalogue={() => scrollTo("catalogue")}
      />

      {/* Info Pages Modal */}
      {activeInfoPage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveInfoPage(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-page-modal-title"
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-[#d49b35]/40 bg-[#123524] p-6 md:p-8 text-[#f7f3e8] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActiveInfoPage(null)}
              aria-label="Close information modal"
              className="absolute right-4 top-4 text-2xl leading-none text-[#f7f3e8]/80 hover:text-[#d49b35]"
            >
              ×
            </button>
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#d49b35]">
              {infoPagesContent[activeInfoPage].eyebrow}
            </p>
            <h2 id="info-page-modal-title" className="mb-6 font-serif text-3xl font-semibold">
              {infoPagesContent[activeInfoPage].title}
            </h2>

            <div className="space-y-5">
              {infoPagesContent[activeInfoPage].sections.map((section) => (
                <div
                  key={section.heading}
                  className="border-b border-[#f7f3e8]/15 pb-4 last:border-none last:pb-0"
                >
                  <h3 className="mb-1.5 text-base font-semibold text-[#d49b35]">
                    {section.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#f7f3e8]/90">{section.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#f7f3e8]/15 pt-4">
              <div className="flex flex-wrap gap-3 text-xs">
                {(
                  [
                    { key: "about", label: "About Us" },
                    { key: "faq", label: "FAQ" },
                    { key: "returns", label: "Return Policies" },
                    { key: "shipping", label: "International Shipping" },
                    { key: "terms", label: "Terms & Conditions" },
                  ] as { key: InfoPageKey; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveInfoPage(tab.key)}
                    className={`underline-offset-4 hover:underline ${
                      activeInfoPage === tab.key
                        ? "font-semibold text-[#d49b35]"
                        : "text-[#f7f3e8]/75"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveInfoPage(null)}
                className="bg-[#d49b35] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#123524] hover:bg-[#c28b2b]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Customer Login / Register Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAuthModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-auth-title"
            className="relative w-full max-w-md border border-[#d49b35]/40 bg-[#123524] p-6 text-[#f7f3e8] shadow-xl"
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close account modal"
              className="absolute right-4 top-4 text-xl leading-none text-[#f7f3e8]/80 hover:text-[#d49b35]"
            >
              ×
            </button>
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#d49b35]">
              Optional Customer Account
            </p>
            <h2 id="customer-auth-title" className="mb-2 font-serif text-2xl font-semibold">
              {authMode === "login" ? "Welcome Back" : "Create an Account"}
            </h2>
            <p className="mb-5 text-sm text-[#f7f3e8]/80">
              {authMode === "login"
                ? "Sign in to access your customer profile, or continue browsing as a guest anytime."
                : "Register an optional account for faster checkout and member updates."}
            </p>

            <form onSubmit={handleCustomerAuthSubmit} className="space-y-4">
              {authMode === "register" && (
                <div>
                  <label
                    htmlFor="customer-auth-name"
                    className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                  >
                    Full Name
                  </label>
                  <input
                    id="customer-auth-name"
                    type="text"
                    required
                    value={authName}
                    onChange={(event) => setAuthName(event.target.value)}
                    placeholder="Your full name"
                    className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="customer-auth-email"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Email Address
                </label>
                <input
                  id="customer-auth-email"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-auth-password"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Password
                </label>
                <input
                  id="customer-auth-password"
                  type="password"
                  required
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                  placeholder="Enter password"
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                />
              </div>

              {authFeedback && (
                <p
                  role="status"
                  className={`text-sm ${
                    authFeedback.type === "success" ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {authFeedback.text}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-[#d49b35] py-3 text-sm font-semibold uppercase tracking-wider text-[#123524] transition hover:bg-[#c28b2b]"
              >
                {authMode === "login" ? "Sign In" : "Register Account"}
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-2 text-center text-xs text-[#f7f3e8]/80">
              {authMode === "login" ? (
                <p>
                  Don’t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setAuthFeedback(null);
                    }}
                    className="font-semibold text-[#d49b35] underline"
                  >
                    Register here
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthFeedback(null);
                    }}
                    className="font-semibold text-[#d49b35] underline"
                  >
                    Sign in
                  </button>
                </p>
              )}
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="text-[#f7f3e8]/60 hover:text-[#f7f3e8]"
              >
                Continue as guest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join the Piperine Circle Modal (Saves Name, Phone, Birthday & Email to Supabase) */}
      {isCircleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-md border border-[#d49b35]/40 bg-[#123524] p-6 text-[#f7f3e8] shadow-xl">
            <button
              type="button"
              onClick={() => setIsCircleOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 text-xl leading-none text-[#f7f3e8]/80 hover:text-[#d49b35]"
            >
              ×
            </button>
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#d49b35]">Piperine Circle</p>
            <h2 className="mb-2 font-serif text-2xl font-semibold">Join as a Loyal Customer</h2>
            <p className="mb-6 text-sm text-[#f7f3e8]/80">
              Register with your details and birthday date for early access, members-only bundles,
              and birthday rewards.
            </p>
            <form onSubmit={handleJoinCircleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="circle-name"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Full Name
                </label>
                <input
                  id="circle-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Your name"
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="circle-phone"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Phone Number
                </label>
                <input
                  id="circle-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="+60 11-2742 6615"
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="circle-birthday"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Birthday Date
                </label>
                <input
                  id="circle-birthday"
                  type="date"
                  required
                  min="1995-01-01"
                  max="2026-12-31"
                  value={customerBirthday}
                  onChange={(event) => setCustomerBirthday(event.target.value)}
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] focus:border-[#d49b35] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="circle-email"
                  className="mb-1 block text-xs uppercase tracking-wider text-[#f7f3e8]/90"
                >
                  Email Address
                </label>
                <input
                  id="circle-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#f7f3e8]/25 bg-[#0c2418] px-3.5 py-2.5 text-sm text-[#f7f3e8] placeholder:text-[#f7f3e8]/40 focus:border-[#d49b35] focus:outline-none"
                />
              </div>
              {statusMessage && (
                <p
                  role="status"
                  className={`text-sm ${statusMessage.type === "success" ? "text-emerald-300" : "text-amber-300"}`}
                >
                  {statusMessage.text}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#d49b35] py-3 text-sm font-semibold uppercase tracking-wider text-[#123524] transition hover:bg-[#c28b2b] disabled:opacity-60"
              >
                {submitting ? "Joining..." : "Complete Registration"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
export { ProductHoverCard };