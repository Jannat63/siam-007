import type { CaseStudyDto, FaqDto, ServiceContent, SiteSettings } from "./types";

/**
 * Single source of truth for site-wide facts. The database `Setting` table can override
 * any top-level key here from /admin/settings.
 *
 * CONTENT NOTES (see docs/content-guide.md):
 * - Stats and case study numbers are copied from the current siamsamin.com. Siam must confirm
 *   each one and add a source (Search Console / GA4 screenshot) before launch.
 * - City: the old site lists both Satkhira and Khulna. Satkhira is used until confirmed.
 */
export const siteDefaults: SiteSettings = {
  name: "Siam Samin",
  url: "https://siamsamin.com",
  jobTitle: "SEO, AEO and GEO consultant",
  tagline: "Your customers are searching. I help them discover, find, remember and choose you.",
  email: "siam@siamsamin.com",
  phone: "+880 1751 946662",
  whatsapp: "8801751946662",
  city: "Satkhira",
  country: "Bangladesh",
  bookingUrl: "https://calendly.com/siamsamin/free-seo-discovery-call",
  linkedin: "https://www.linkedin.com/in/siamsamin",
  facebook: "https://www.facebook.com/siamsamin.me/",
  yearsExperience: "3+",
  heroStats: [
    { value: "+230%", label: "Organic traffic growth", note: "Migration and education agency, 12+ months" },
    { value: "150+", label: "Keywords ranked in the top 10" },
    { value: "4.1x", label: "Return on Meta ad spend" },
  ],
};

export const siteSettingKeys = Object.keys(siteDefaults) as (keyof SiteSettings)[];

export const services: ServiceContent[] = [
  {
    slug: "seo",
    path: "/search-engine-optimization-seo/",
    group: "seo",
    title: "SEO strategy and consulting",
    navTitle: "SEO strategy",
    headline: "A search plan built around your business, not a checklist",
    summary:
      "Market and competitor research, keyword strategy and a prioritised roadmap, so every month of SEO work goes where it pays back.",
    intro: [
      "Most SEO underperforms because the work is not prioritised. I start with your business goals, your customers' real search behaviour and what your competitors already own, then rank the opportunities by effort and payoff.",
      "You get a roadmap you can hand to your team or have me implement: what to fix, what to publish, what to leave alone, and how each piece will be measured.",
    ],
    deliverables: [
      { title: "Competitor and market research", text: "Who ranks for the searches that matter to you, and why they are winning them." },
      { title: "Keyword and intent map", text: "Every target page matched to a search intent, so your pages stop competing with each other." },
      { title: "Prioritised roadmap", text: "Quick wins first, then the larger projects, in the order they should be done." },
      { title: "Ecommerce and content planning", text: "Category, product and article plans that follow how your buyers actually search." },
      { title: "Reporting tied to leads and sales", text: "Search Console and GA4 set up around enquiries and revenue, not only rankings." },
    ],
    fit: [
      "You have a website but traffic has flattened or never started",
      "You are planning a redesign or migration and cannot afford to lose rankings",
      "You want one clear plan before spending on content or links",
    ],
    faqs: [
      {
        question: "How long does SEO take to show results?",
        answer:
          "Technical and on-page fixes can move rankings within weeks, but meaningful traffic growth usually takes three to six months, and competitive terms take longer. The timeline depends on your site's current state, your competition and how quickly changes go live.",
      },
      {
        question: "Do you guarantee rankings?",
        answer:
          "No. Nobody controls Google's results. What I commit to is a clear plan, visible progress and reporting on the numbers that matter to your business.",
      },
    ],
    seoTitle: "SEO Strategy and Consulting in Bangladesh",
    seoDescription:
      "Prioritised SEO strategy for businesses in Bangladesh and abroad: competitor research, keyword mapping and a roadmap tied to leads and sales.",
  },
  {
    slug: "on-page-seo",
    path: "/services/on-page-seo/",
    group: "seo",
    title: "On-page SEO",
    navTitle: "On-page SEO",
    headline: "Pages that say exactly what searchers and Google are looking for",
    summary:
      "Titles, headings, copy structure, internal links and schema, rebuilt page by page around search intent.",
    intro: [
      "A page ranks when it answers the search better than the pages around it. On-page SEO is the work of making that answer obvious: the right topic, the right structure, the right signals.",
      "I work through your most valuable pages in order, rewrite what needs rewriting and give your team a repeatable template for new pages.",
    ],
    deliverables: [
      { title: "Title and meta rewrites", text: "Written to earn the click, not only to include the keyword." },
      { title: "Content structure", text: "Headings, answer-first paragraphs and sections that match what searchers want to know." },
      { title: "Internal linking", text: "Links that pass authority to the pages that make you money." },
      { title: "Schema markup", text: "Structured data so search engines and AI tools can read who you are and what you offer." },
      { title: "Image and media optimisation", text: "Alt text, file size and formats that help rankings and speed." },
    ],
    fit: [
      "Your pages are indexed but sit on page two or three",
      "Several pages target the same keyword and compete with each other",
      "Your content is accurate but hard to scan or thin on detail",
    ],
    faqs: [
      {
        question: "What is the difference between on-page and technical SEO?",
        answer:
          "On-page SEO is about the content and structure of each page. Technical SEO is about how your whole site is built, crawled and served. Both are needed, and they usually get fixed in different sprints.",
      },
    ],
    seoTitle: "On-Page SEO Services in Bangladesh",
    seoDescription:
      "On-page SEO that matches each page to search intent: titles, content structure, internal links and schema for higher rankings and better clicks.",
  },
  {
    slug: "technical-seo",
    path: "/services/technical-seo/",
    group: "seo",
    title: "Technical SEO and audits",
    navTitle: "Technical SEO",
    headline: "Fix what stops Google from crawling, indexing and trusting your site",
    summary:
      "Crawl and index audits, site architecture, Core Web Vitals and migration safety checks, with fixes ranked by impact.",
    intro: [
      "Technical problems are silent. A page that cannot be crawled or is slow on mobile will lose to a weaker page that can. An audit shows exactly where your site is leaking visibility.",
      "Every issue in the report comes with why it matters, how to fix it and how urgent it is, so your developer can work from it directly.",
    ],
    deliverables: [
      { title: "Crawl and indexing audit", text: "What Google can and cannot see, and why pages are missing from the index." },
      { title: "Site architecture review", text: "URL structure, navigation depth and internal paths that help both users and crawlers." },
      { title: "Core Web Vitals", text: "Speed and stability fixes for real-world mobile performance." },
      { title: "Migration and redesign safety", text: "Redirect maps and pre-launch checks so a new site does not lose existing rankings." },
      { title: "Structured data and errors", text: "Schema validation, duplicate content, canonical and status-code problems." },
    ],
    fit: [
      "Pages are missing from Google or flip in and out of the index",
      "The site is slow on mobile or fails Core Web Vitals",
      "You are about to move platforms, domains or URL structure",
    ],
    faqs: [
      {
        question: "Will you fix the issues or only report them?",
        answer:
          "Both are possible. The audit is written so your developer can implement it. If you prefer, I can work alongside them or implement fixes on supported platforms such as WordPress.",
      },
    ],
    seoTitle: "Technical SEO Audit and Fixes in Bangladesh",
    seoDescription:
      "Technical SEO audits covering crawling, indexing, site architecture and Core Web Vitals, with a prioritised fix list your developer can use.",
  },
  {
    slug: "local-seo",
    path: "/services/local-seo/",
    group: "seo",
    title: "Local SEO and Google Maps",
    navTitle: "Local SEO",
    headline: "Be the business people find when they search nearby",
    summary:
      "Google Business Profile, Maps ranking, reviews and local pages that turn local searches into calls and visits.",
    intro: [
      "Local searches are high intent: someone looking for a clinic, a mechanic or a restaurant nearby is usually ready to act. Showing up in the Maps results is often the difference between a call and nothing.",
      "I optimise your Google Business Profile, your location pages and the signals around them, and set up tracking for calls, directions and enquiries.",
    ],
    deliverables: [
      { title: "Google Business Profile optimisation", text: "Categories, services, descriptions, photos and posts, set up the way Google rewards." },
      { title: "Maps ranking strategy", text: "Where you rank today by area and what it takes to move up." },
      { title: "Local citations and consistency", text: "Your name, address and phone number matching everywhere they appear." },
      { title: "Review strategy", text: "A simple, compliant way to earn and respond to reviews." },
      { title: "Local landing pages", text: "Pages for each service and location you want to win." },
    ],
    fit: [
      "You serve customers in a specific city or area",
      "Competitors appear in the map pack and you do not",
      "You want to know how many calls and visits search actually brings",
    ],
    faqs: [
      {
        question: "Do I need a physical shop to rank locally?",
        answer:
          "You need a business address or a defined service area that Google accepts. Service-area businesses can rank too, with a different profile setup. We check what applies to you in the first call.",
      },
    ],
    seoTitle: "Local SEO and Google Maps Ranking Services",
    seoDescription:
      "Local SEO and Google Business Profile optimisation that helps nearby customers find and call you. Maps ranking, reviews and local landing pages.",
  },
  {
    slug: "aeo",
    path: "/answer-engine-optimization-aeo/",
    group: "ai",
    title: "Answer Engine Optimization (AEO)",
    navTitle: "Answer engine optimization",
    headline: "Be the direct answer, not one of ten blue links",
    summary:
      "Content and markup that earn featured snippets, People Also Ask boxes, voice answers and AI answer boxes.",
    intro: [
      "Answer Engine Optimization is the practice of structuring your content so that search engines and assistants can lift a clear answer from it. The searcher gets the answer; you get the credit and the visit.",
      "It builds on solid SEO. The difference is format: a direct answer first, then the depth, written for a specific question and marked up so machines can read it.",
    ],
    deliverables: [
      { title: "Question research", text: "The questions your customers ask at each stage, from search data and People Also Ask." },
      { title: "Answer-first content", text: "Pages and sections written so the answer sits at the top, followed by proof and detail." },
      { title: "FAQ and HowTo structure", text: "Question headings and schema markup applied where they are valid and useful." },
      { title: "Featured snippet targeting", text: "Page formats chosen for lists, tables and definitions that Google likes to extract." },
      { title: "Voice search readiness", text: "Short, natural answers written the way people speak their questions." },
    ],
    fit: [
      "You rank on page one but a competitor owns the featured snippet",
      "Your market asks a lot of how, what and which questions",
      "You want content that works for Google and for AI assistants",
    ],
    faqs: [
      {
        question: "What is answer engine optimization?",
        answer:
          "AEO is optimizing content so that search engines and AI assistants can use it as a direct answer to a question. It covers featured snippets, People Also Ask, voice results and answer boxes in AI search.",
      },
      {
        question: "How is AEO different from SEO?",
        answer:
          "SEO aims to rank pages. AEO aims to have a specific answer from your page selected and shown. They share foundations such as relevance, authority and technical health, but AEO adds question-led structure and markup.",
      },
    ],
    seoTitle: "Answer Engine Optimization (AEO) Services",
    seoDescription:
      "AEO services to win featured snippets, People Also Ask and AI answer boxes with answer-first content, FAQ structure and schema markup.",
  },
  {
    slug: "geo",
    path: "/generative-engine-optimization-geo/",
    group: "ai",
    title: "Generative Engine Optimization (GEO)",
    navTitle: "Generative engine optimization",
    headline: "Get your brand understood and cited by ChatGPT, Gemini and AI Overviews",
    summary:
      "Entity clarity, citable content and trust signals, so AI search tools describe your business accurately and recommend it.",
    intro: [
      "People now ask ChatGPT, Gemini, Perplexity and Google's AI Overviews who to hire and what to buy. These tools build answers from sources they can understand and trust, and they cite some brands far more than others.",
      "GEO makes your business easy to understand and hard to ignore: a clear entity, consistent facts across the web, content worth quoting and technical access for AI crawlers.",
    ],
    deliverables: [
      { title: "AI visibility check", text: "What the main AI tools say about your brand today, which sources they cite and where competitors appear instead." },
      { title: "Entity and brand clarity", text: "A consistent description of who you are, what you do and where, across your site and profiles." },
      { title: "Citable content", text: "Pages with clear claims, original data and named expertise that AI tools can quote." },
      { title: "Authority and mentions", text: "Places that AI tools already trust in your field, and how to be present on them." },
      { title: "Technical access", text: "Crawler rules, llms.txt and structured data that let AI tools read your site." },
    ],
    fit: [
      "Customers say they asked an AI assistant for recommendations",
      "AI tools describe your business wrongly or not at all",
      "You want to prepare for search that does not look like ten links",
    ],
    faqs: [
      {
        question: "What is generative engine optimization?",
        answer:
          "GEO is optimizing your brand and content so that generative AI tools such as ChatGPT, Gemini, Perplexity and Google AI Overviews understand it, trust it and include it in their answers.",
      },
      {
        question: "Can anyone guarantee a ChatGPT recommendation?",
        answer:
          "No. These systems change often and are not controlled by anyone. GEO improves the odds by making your information clear, consistent and well sourced, and I track what the tools say so progress is visible.",
      },
    ],
    seoTitle: "Generative Engine Optimization (GEO) Services",
    seoDescription:
      "GEO services to help ChatGPT, Gemini, Perplexity and Google AI Overviews understand, trust and cite your brand. Entity clarity and citable content.",
  },
  {
    slug: "social-media-marketing",
    path: "/services/social-media-marketing/",
    group: "growth",
    title: "Meta ads and social media marketing",
    navTitle: "Meta ads and social",
    headline: "Paid social that is measured by sales, not clicks",
    summary:
      "Meta campaign setup, creative testing and conversion tracking that work alongside your search presence.",
    intro: [
      "Search captures people who already want something. Paid social finds the people who will want it. Used together, each makes the other cheaper to run.",
      "I build campaigns around a measurable goal, set up tracking before any money is spent and report on cost per lead and return on ad spend.",
    ],
    deliverables: [
      { title: "Campaign structure", text: "Audiences, budgets and objectives set up so results can be read cleanly." },
      { title: "Creative testing", text: "A simple system for testing messages and formats and keeping what works." },
      { title: "Conversion tracking", text: "Pixel and server-side events configured so Meta optimises for real leads and sales." },
      { title: "Retargeting", text: "Bringing back visitors from search and content who did not convert the first time." },
      { title: "Clear reporting", text: "Spend, leads and return in one view you can read in five minutes." },
    ],
    fit: [
      "You want leads or sales from Meta without wasting the budget",
      "You already run ads but cannot tell which ones work",
      "You want social and search to support each other",
    ],
    faqs: [
      {
        question: "Do you manage ad spend?",
        answer:
          "Ad spend is paid by you directly to Meta from your own ad account. I manage the setup, optimisation and reporting, and you keep ownership of the account.",
      },
    ],
    seoTitle: "Meta Ads and Social Media Marketing Services",
    seoDescription:
      "Meta ads management with conversion tracking, creative testing and clear reporting, built to work alongside your SEO and local search presence.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export const caseStudies: CaseStudyDto[] = [
  {
    slug: "migration-education-agency",
    title: "From limited visibility to 230% organic growth",
    industry: "Migration and education agency",
    summary:
      "An SEO strategy strengthened organic visibility, improved rankings for priority keywords and generated qualified enquiries for a migration and education agency.",
    problem:
      "The agency had limited visibility in search for the services it wanted to be known for, so most enquiries came from outside organic search.",
    approach:
      "A tailored SEO strategy focused on the agency's priority keywords: on-page improvements, content aligned with what prospective students and applicants search for, and ongoing optimisation based on performance data.",
    results: [
      { label: "Traffic increase", value: "+230%" },
      { label: "Primary keywords on page one", value: "1st page" },
      { label: "Qualified enquiries", value: "100+" },
      { label: "Engagement length", value: "12+ months" },
    ],
    durationMonths: 12,
    published: true,
    order: 1,
  },
  {
    slug: "aesthetic-clinic-local-seo",
    title: "From low visibility to more booking enquiries",
    industry: "Aesthetic clinic",
    summary:
      "A targeted local SEO strategy strengthened Google search and Maps visibility, improved rankings for high-intent treatment keywords and attracted more qualified consultation enquiries.",
    problem:
      "The clinic was hard to find for the treatments people search for before booking a consultation.",
    approach:
      "Local SEO focused on Google Maps and Business Profile visibility, plus content and on-page work for high-intent treatment keywords.",
    results: [
      { label: "Traffic increase", value: "+196%" },
      { label: "Google Maps visibility", value: "Top 3" },
      { label: "Qualified enquiries", value: "340+" },
    ],
    published: true,
    order: 2,
  },
  {
    slug: "automotive-local-seo",
    title: "A stronger automotive search presence",
    industry: "Automotive, local SEO",
    summary:
      "An optimised Google Business Profile and local SEO work improved Maps visibility and attracted more nearby customers.",
    problem:
      "Nearby drivers searching for the service were finding competitors first on Google Maps.",
    approach:
      "Google Business Profile optimisation and local SEO to improve visibility in Maps and in location-based searches.",
    results: [
      { label: "Google Business Profile visibility", value: "+200%" },
      { label: "Google Maps visibility", value: "Top 3" },
      { label: "Qualified calls", value: "150+" },
    ],
    published: true,
    order: 3,
  },
];

export const homeFaqs: FaqDto[] = [
  {
    page: "home",
    order: 1,
    question: "Who is Siam Samin and what does he do?",
    answer:
      "Siam Samin is an SEO consultant and digital marketer based in Bangladesh who specialises in SEO, Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO). He helps businesses get found on Google and in AI tools such as ChatGPT and Gemini, and turns that visibility into traffic, leads and sales.",
  },
  {
    page: "home",
    order: 2,
    question: "What is the difference between SEO, AEO and GEO?",
    answer:
      "SEO helps your pages rank in search results. AEO structures your content so that search engines and assistants can use it as a direct answer. GEO makes your brand clear and citable so that generative AI tools such as ChatGPT, Gemini and Perplexity include it in their responses. They build on each other, and most businesses need the SEO foundation first.",
  },
  {
    page: "home",
    order: 3,
    question: "What services does Siam specialise in?",
    answer:
      "SEO strategy, technical SEO audits, on-page SEO, local SEO and Google Business Profile, ecommerce SEO, keyword research, link building, AI search optimization (AEO and GEO) and Meta ads. Each strategy is built around your goals, audience and competition.",
  },
  {
    page: "home",
    order: 4,
    question: "What makes Siam different from other SEO consultants?",
    answer:
      "He combines proven SEO foundations with AEO and GEO, and measures success by enquiries and revenue rather than rankings alone. You always know what is being worked on, why it matters and how progress is measured.",
  },
  {
    page: "home",
    order: 5,
    question: "Does Siam work with international clients?",
    answer:
      "Yes. Siam works remotely with clients in Bangladesh and in other markets, including the UK, USA, Australia and the Middle East. Whether you need stronger Google visibility, local search growth or an AI search strategy, the plan is built around your market.",
  },
  {
    page: "home",
    order: 6,
    question: "How do we get started?",
    answer:
      "Book a free discovery call or request a free SEO audit. We discuss your business, your goals and where you stand in search today, and I tell you honestly whether and how I can help.",
  },
];

export const shiftStages = [
  {
    name: "Discover",
    text: "Customers see you in the results for the questions and searches that matter.",
    work: "SEO strategy, keyword research, content",
    href: "/search-engine-optimization-seo/",
  },
  {
    name: "Find",
    text: "Your site is easy to crawl and fast, and your Google profile shows up on Maps.",
    work: "Technical SEO, local SEO",
    href: "/services/technical-seo/",
  },
  {
    name: "Remember",
    text: "AI assistants understand who you are and name you in their answers.",
    work: "AEO and GEO",
    href: "/generative-engine-optimization-geo/",
  },
  {
    name: "Choose",
    text: "The page turns attention into a call, a form or a booking.",
    work: "On-page SEO, conversion tracking, reporting",
    href: "/services/on-page-seo/",
  },
];

export const processSteps = [
  {
    title: "Discovery and alignment",
    text: "We talk through your business, audience, challenges and the results that matter most to you.",
  },
  {
    title: "Audit and research",
    text: "I assess your site, competitors and visibility across Google and AI search, and find the real opportunities.",
  },
  {
    title: "Strategy and roadmap",
    text: "You get a prioritised plan that matches your goals, your resources and your growth potential.",
  },
  {
    title: "Execution and optimisation",
    text: "The plan is put into action, tested and refined using real performance data.",
  },
];

export const tools = [
  "Google Search Console",
  "Google Analytics 4",
  "Ahrefs",
  "SEMrush",
  "Screaming Frog",
  "PageSpeed Insights",
  "Bing Webmaster Tools",
  "Schema.org",
  "WordPress",
  "ChatGPT and Gemini",
];
