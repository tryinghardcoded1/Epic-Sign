/**
 * Authoritative route catalog for all 40 visitor paths + private /requests route.
 * Titles are verbatim from the Epic Signs & Graphics reference specification.
 * Descriptions are grounded in page copy and marked as proposed in the handoff.
 */

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  isPrivate?: boolean;
}

export const VISITOR_ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Epic Signs & Graphics | Brooklyn, NYC, Long Island & Central NJ',
    description: 'Epic Signs & Graphics helps businesses turn their branding into storefront signs, channel letters, awnings, window graphics, vehicle wraps, interior signage, and large-format print.',
  },
  {
    path: '/about',
    title: 'About Epic | Epic Signs & Graphics',
    description: 'A Brooklyn sign and graphics business helping shops, organizations, and commercial fleets turn their identity into something people can see. Founded as Famous Signs in 1992.',
  },
  {
    path: '/case-studies',
    title: 'Installation Photo Case Studies | Epic Signs & Graphics',
    description: 'Photo-led case studies of visible storefront layouts, sign hierarchy, awning graphics, and glass coverage across NYC.',
  },
  {
    path: '/case-studies/flatlands-bakery',
    title: 'Flatlands Bakery — Storefront Photo Case Study | Epic Signs & Graphics',
    description: 'A photo-led look at the relationship between a large bakery name, illustrated food marks, and the supporting awning message at 5815 Flatlands Avenue, Brooklyn.',
  },
  {
    path: '/case-studies/queens-glam-palace',
    title: 'Queen’s Glam Palace — Storefront Photo Case Study | Epic Signs & Graphics',
    description: 'An original storefront photograph showing a decorative primary name and a compact service description on a dark fascia.',
  },
  {
    path: '/case-studies/taco-gyro',
    title: 'Taco & Gyro — Storefront Photo Case Study | Epic Signs & Graphics',
    description: 'An original night photograph showing how the sign, green awning, and lower glass graphics work as a connected restaurant frontage.',
  },
  {
    path: '/case-studies/wake-n-bean',
    title: 'Wake ’n Bean — Storefront Photo Case Study | Epic Signs & Graphics',
    description: 'An original night photograph documenting a large primary name, three concise service categories, and product imagery along the storefront edges.',
  },
  {
    path: '/guides',
    title: 'Sign, Wrap & Print Planning Guides | Epic Signs & Graphics',
    description: 'Practical guides for the questions that come before a sign, wrap, or print order.',
  },
  {
    path: '/guides/planning-a-storefront-sign',
    title: 'How to plan a storefront sign before you request a quote | Epic Signs & Graphics',
    description: 'A practical guide to sign format, storefront photos, glass measurements, artwork, property information, and the decisions that shape a useful sign quote.',
  },
  {
    path: '/guides/print-ready-artwork',
    title: 'A practical artwork checklist for large-format printing | Epic Signs & Graphics',
    description: 'Understand final dimensions, vector logos, image resolution, text accuracy, color expectations and finishing before sending banners, menus, boards or backdrops to print.',
  },
  {
    path: '/guides/vehicle-wrap-coverage',
    title: 'Full wrap, partial wrap, or lettering: choosing vehicle coverage | Epic Signs & Graphics',
    description: 'Compare three ways to brand a commercial vehicle, understand the role of the original paint, and prepare useful details for a vehicle wrap or fleet quote.',
  },
  {
    path: '/industries',
    title: 'Signs by Industry | Business Sign & Graphics Packages | Epic Signs & Graphics',
    description: 'Connect the signs, graphics, and print pieces that belong in one coordinated project for your industry.',
  },
  {
    path: '/industries/beauty-salons',
    title: 'Signs for Beauty salons & barbershops | Epic Signs & Graphics',
    description: 'Carry the salon identity from the street to the reception area with exterior signs, glass privacy, and interior branding.',
  },
  {
    path: '/industries/churches-community-spaces',
    title: 'Signs for Churches & community spaces | Epic Signs & Graphics',
    description: 'Church and community signage, event graphics, awnings, and recognition pieces.',
  },
  {
    path: '/industries/contractors-service-businesses',
    title: 'Signs for Contractors & service businesses | Epic Signs & Graphics',
    description: 'Vehicle graphics, job-site boards, and shop signage for contractors and service businesses.',
  },
  {
    path: '/industries/delis-grocery-stores',
    title: 'Signs for Delis & grocery stores | Epic Signs & Graphics',
    description: 'Connect the store name, food offer, menu boards, and everyday information across the façade and glass.',
  },
  {
    path: '/industries/medical-professional-offices',
    title: 'Signs for Medical & professional offices | Epic Signs & Graphics',
    description: 'Entrance identification, reception branding, frosted privacy film, and room signage for offices.',
  },
  {
    path: '/industries/restaurants-cafes',
    title: 'Signs for Restaurants & cafés | Epic Signs & Graphics',
    description: 'Restaurant and café signs, awnings, window graphics, and printed menu boards.',
  },
  {
    path: '/portfolio',
    title: 'Signs, vehicle graphics & project portfolio | Epic Signs & Graphics',
    description: 'Explore 47 storefronts, commercial vehicle graphics, custom lettering, artwork, and design concepts.',
  },
  {
    path: '/print-shop',
    title: 'Print Shop | Banners, signs, displays & vehicle magnets | Epic Signs & Graphics',
    description: 'Configure vinyl banners, mesh banners, corrugated plastic signs, retractable stands, Signicade A-frames, and vehicle magnets for a quote request.',
  },
  {
    path: '/products',
    title: 'Light Boxes, Blade Signs, Awning Recovery, Privacy Film & Lettering | Epic Signs & Graphics',
    description: 'Explore construction, design decisions, and project planning for five common signage products.',
  },
  {
    path: '/products/awning-recovery',
    title: 'Awning recovery in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Give a suitable existing awning frame a new cover and graphic direction.',
  },
  {
    path: '/products/blade-signs',
    title: 'Blade signs in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Custom projecting blade signs for sidewalk approach visibility.',
  },
  {
    path: '/products/frosted-window-film',
    title: 'Frosted window film in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Translucent privacy bands, decorative glass treatments, and branded frosted graphics.',
  },
  {
    path: '/products/light-box-signs',
    title: 'Light box signs in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Custom illuminated cabinet signs and graphic face replacements.',
  },
  {
    path: '/products/truck-lettering',
    title: 'Truck & van lettering in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Commercial truck and van lettering with a clear company name, service, and contact message.',
  },
  {
    path: '/quote',
    title: 'Request a quote | Epic Signs & Graphics',
    description: 'Four-step guided quote request for storefronts, channel letters, awnings, windows, vehicle wraps, print orders, and custom graphics.',
  },
  {
    path: '/service-area',
    title: 'NYC, Long Island & Central NJ service area | Epic Signs & Graphics',
    description: 'Epic Signs & Graphics serves projects across New York City, Long Island, and Central New Jersey from Brooklyn.',
  },
  {
    path: '/service-area/central-new-jersey',
    title: 'Custom Signs & Graphics in Central New Jersey | Epic Signs & Graphics',
    description: 'Storefront signs, awnings, vehicle wraps, window graphics and print for Woodbridge, Fords, and surrounding Central NJ communities.',
  },
  {
    path: '/service-area/long-island',
    title: 'Custom Signs & Graphics in Long Island | Epic Signs & Graphics',
    description: 'Signs, wraps, and business graphics across Nassau County and Suffolk County.',
  },
  {
    path: '/service-area/new-york-city',
    title: 'Custom Signs & Graphics in New York City | Epic Signs & Graphics',
    description: 'Brooklyn-based sign and graphic services across Brooklyn, Manhattan, Queens, The Bronx, and Staten Island.',
  },
  {
    path: '/services',
    title: 'Custom Sign, Wrap & Print Services | Epic Signs & Graphics',
    description: 'Compare storefront signs, channel letters, awnings, window graphics, vehicle wraps, large-format printing, interior signage, and custom graphics.',
  },
  {
    path: '/services/awnings',
    title: 'Awnings in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Commercial awnings and cover recovery designed around your entrance.',
  },
  {
    path: '/services/channel-letters',
    title: 'Channel letters in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Custom front-lit, halo-lit, combination, and non-illuminated dimensional channel letters.',
  },
  {
    path: '/services/custom-signs-graphics',
    title: 'Custom signs & graphics in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Custom signs, plaques, CNC & laser cut pieces, apparel, and coordinated event packages.',
  },
  {
    path: '/services/interior-signage',
    title: 'Interior signage in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Reception logos, wall graphics, directories, room signs, and menu boards.',
  },
  {
    path: '/services/large-format-printing',
    title: 'Large-format printing in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Banners, backdrops, posters, menus, rigid boards, and display graphics at the scale you need.',
  },
  {
    path: '/services/storefront-signs',
    title: 'Storefront signs in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Flat panel signs, light boxes, blade signs, and coordinated storefront signage packages.',
  },
  {
    path: '/services/vehicle-wraps',
    title: 'Vehicle wraps in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Full wraps, partial wraps, lettering, decals, and commercial fleet graphics.',
  },
  {
    path: '/services/window-graphics',
    title: 'Window graphics in NYC, Long Island & Central NJ | Epic Signs & Graphics',
    description: 'Full-color graphics, perforated film, frosted privacy film, and cut vinyl lettering.',
  },
];

export const PRIVATE_REQUESTS_ROUTE: RouteMeta = {
  path: '/requests',
  title: 'Review Quote Requests | Epic Signs & Graphics',
  description: 'Private administrator inbox for quote requests.',
  isPrivate: true,
};

export const ROUTE_MAP: Map<string, RouteMeta> = new Map(
  [...VISITOR_ROUTES, PRIVATE_REQUESTS_ROUTE].map((r) => [r.path, r]),
);

export const VALID_SERVICE_SLUGS = [
  'storefront-signs',
  'channel-letters',
  'awnings',
  'window-graphics',
  'vehicle-wraps',
  'large-format-printing',
  'interior-signage',
  'custom-signs-graphics',
] as const;

export const VALID_PRODUCT_SLUGS = [
  'light-box-signs',
  'blade-signs',
  'awning-recovery',
  'frosted-window-film',
  'truck-lettering',
] as const;

export const VALID_INDUSTRY_SLUGS = [
  'delis-grocery-stores',
  'restaurants-cafes',
  'beauty-salons',
  'contractors-service-businesses',
  'churches-community-spaces',
  'medical-professional-offices',
] as const;

export const HEADER_SERVICES_MENU = [
  { label: 'Storefront signs', href: '/services/storefront-signs' },
  { label: 'Channel letters', href: '/services/channel-letters' },
  { label: 'Awnings', href: '/services/awnings' },
  { label: 'Window graphics', href: '/services/window-graphics' },
  { label: 'Vehicle wraps', href: '/services/vehicle-wraps' },
  { label: 'Large-format printing', href: '/services/large-format-printing' },
  { label: 'Interior signage', href: '/services/interior-signage' },
  { label: 'Custom signs & graphics', href: '/services/custom-signs-graphics' },
];

export const HEADER_PRODUCTS_MENU = [
  { label: 'Light box signs', href: '/products/light-box-signs' },
  { label: 'Blade signs', href: '/products/blade-signs' },
  { label: 'Awning recovery', href: '/products/awning-recovery' },
  { label: 'Frosted window film', href: '/products/frosted-window-film' },
  { label: 'Truck & van lettering', href: '/products/truck-lettering' },
];

export const FOOTER_EXPLORE_LINKS = [
  { label: 'All services', href: '/services' },
  { label: 'Specific products', href: '/products' },
  { label: 'Print Shop', href: '/print-shop' },
  { label: 'Signs by industry', href: '/industries' },
  { label: 'Photo case studies', href: '/case-studies' },
  { label: 'Our work', href: '/portfolio' },
  { label: 'Planning guides', href: '/guides' },
  { label: 'About Epic', href: '/about' },
  { label: 'Service area', href: '/service-area' },
];

export const FOOTER_START_LINKS = [
  { label: 'Request a quote', href: '/quote', arrow: true },
  { label: 'Help me choose a service', href: '/quote?service=not-sure' },
  { label: 'Review quote requests', href: '/requests' },
];
