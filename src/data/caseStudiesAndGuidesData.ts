import type { CaseStudyRecord, GuideRecord } from '../types/site';

export const CASE_STUDIES: CaseStudyRecord[] = [
  {
    slug: 'flatlands-bakery',
    path: '/case-studies/flatlands-bakery',
    title: 'Flatlands Bakery — Storefront Photo Case Study | Epic Signs & Graphics',
    name: 'Flatlands Bakery',
    industryLabel: 'RESTAURANTS & CAFÉS',
    eyebrow: 'RESTAURANTS & CAFÉS · ORIGINAL PORTFOLIO PHOTOGRAPH',
    heroTitle: 'A bakery identity across dimensional lettering and an orange awning.',
    heroLead: 'A photo-led look at the relationship between a large bakery name, illustrated food marks, and the supporting awning message.',
    addressNote: '5815 Flatlands Avenue, Brooklyn',
    creditNote: 'Original supplied portfolio photograph · Photo-led study of the installed layout and visible graphics.',
    image: {
      src: '/images/flatlands-bakery-photo.webp',
      alt: 'Original photograph of Flatlands Bakery dimensional storefront lettering and bright orange awning',
    },
    summary: 'A photo-led look at the relationship between a large bakery name, illustrated food marks, and the supporting awning message.',
    details: [
      { title: 'Primary identity', description: 'Large dimensional wording and round illustrated marks sit above the awning.' },
      { title: 'Supporting message', description: 'The orange canopy carries the baked-goods message, with smaller supporting categories.' },
      { title: 'Address placement', description: 'The street address appears on the front valance.' },
    ],
    services: [
      { label: 'Storefront signs', href: '/services/storefront-signs' },
      { label: 'Channel letters', href: '/services/channel-letters' },
      { label: 'Awnings', href: '/services/awnings' },
    ],
    quoteHref: '/quote?service=storefront-signs&industry=restaurants-cafes',
    industryHref: '/industries/restaurants-cafes',
    narrative: [
      {
        title: 'The visible layout',
        paragraphs: [
          'The photograph shows a wide brick façade with the bakery name positioned above an orange awning. Large pale lettering gives “Flatlands” prominence, while the bakery wording and illustrated cake marks extend the identity across the front. The sign and awning use different surfaces to carry different levels of information.',
          'The canopy presents the baked-goods message in a broad band, while the address belongs to the narrower front valance. This separation gives the primary name, the offer, and the location information their own places.',
        ],
      },
      {
        title: 'Design decisions worth noticing',
        paragraphs: [
          'The orange cover creates a strong color area below the lettering. It does not need to repeat the complete main sign to connect with it: the product message and related illustrated marks provide the relationship.',
          'For a similar project, the useful questions would include the available façade width, the complete name and logo, the desired awning shape, and the wording for each visible face. The condition of any existing frame would be reviewed separately if recovery were being considered.',
        ],
      },
    ],
    takeaways: [
      'Give the primary business name a clear place on the façade.',
      'Use the canopy and valance for appropriate supporting information.',
      'Review every surface as part of one coordinated entrance.',
    ],
    otherSlugs: ['taco-gyro', 'wake-n-bean', 'queens-glam-palace'],
  },
  {
    slug: 'taco-gyro',
    path: '/case-studies/taco-gyro',
    title: 'Taco & Gyro — Storefront Photo Case Study | Epic Signs & Graphics',
    name: 'Taco & Gyro',
    industryLabel: 'RESTAURANTS & CAFÉS',
    eyebrow: 'RESTAURANTS & CAFÉS · ORIGINAL PORTFOLIO PHOTOGRAPH',
    heroTitle: 'A restaurant entrance with illuminated identity and food window graphics.',
    heroLead: 'An original night photograph shows how the sign, green awning, and lower glass graphics work as a connected restaurant frontage.',
    addressNote: '271 Bay Ridge Avenue, Brooklyn',
    creditNote: 'Original supplied portfolio photograph · Photo-led study of the installed layout and visible graphics.',
    image: {
      src: '/images/taco-gyro-photo.webp',
      alt: 'Original nighttime photograph of Taco and Gyro sign, green striped awning, door logo and food window graphics',
    },
    summary: 'An original night photograph shows how the sign, green awning, and lower glass graphics work as a connected restaurant frontage.',
    details: [
      { title: 'Nighttime identification', description: 'Bright main wording and brand symbols sit above the canopy.' },
      { title: 'Entrance color', description: 'The green striped awning repeats the visual direction of the sign and food panels.' },
      { title: 'Pane-by-pane imagery', description: 'Food graphics use the lower fixed panes, with a separate brand mark on the door.' },
    ],
    services: [
      { label: 'Channel letters', href: '/services/channel-letters' },
      { label: 'Awnings', href: '/services/awnings' },
      { label: 'Window graphics', href: '/services/window-graphics' },
    ],
    quoteHref: '/quote?service=channel-letters&industry=restaurants-cafes',
    industryHref: '/industries/restaurants-cafes',
    narrative: [
      {
        title: 'The visible layout',
        paragraphs: [
          'The nighttime photograph shows the main restaurant wording above a green striped awning. Green and pink lettering, an illustrated taco mark, and a halal symbol are arranged on a dark sign background. A smaller Mediterranean-grill description supports the primary identity.',
          'Below the canopy, food photographs occupy the lower sections of the fixed glass. A separate door graphic identifies the entrance. The upper glass remains largely open, allowing a view into the space rather than treating every pane as a fully covered promotional surface.',
        ],
      },
      {
        title: 'A useful restaurant planning example',
        paragraphs: [
          'The primary name, the entrance color, and the food imagery each have a distinct job. The name identifies the destination; the awning frames the entrance; the glass shows selected products. The relationship is created through the palette and reading order.',
          'For another restaurant, a brief should identify the food categories, approved imagery, desired clear glass, and the exact dimensions of each pane. Lighting and sign construction need their own review, along with the façade, power, and mounting scope.',
        ],
      },
    ],
    takeaways: [
      'Keep the main restaurant name stronger than its supporting description.',
      'Plan the door separately from fixed window panes.',
      'Decide how much glass should remain open before arranging food graphics.',
    ],
    otherSlugs: ['flatlands-bakery', 'wake-n-bean', 'queens-glam-palace'],
  },
  {
    slug: 'wake-n-bean',
    path: '/case-studies/wake-n-bean',
    title: 'Wake ’n Bean — Storefront Photo Case Study | Epic Signs & Graphics',
    name: 'Wake ’n Bean',
    industryLabel: 'DELIS & GROCERY STORES',
    eyebrow: 'DELIS & GROCERY STORES · ORIGINAL PORTFOLIO PHOTOGRAPH',
    heroTitle: 'A clear deli and café name above an open, active storefront.',
    heroLead: 'An original night photograph documents a large primary name, three concise service categories, and product imagery along the storefront edges.',
    creditNote: 'Original supplied portfolio photograph · Photo-led study of the installed layout and visible graphics.',
    image: {
      src: '/images/wake-n-bean-photo.webp',
      alt: 'Original nighttime photograph of Wake n Bean storefront with white lettering, yellow category panels and food graphics',
    },
    summary: 'An original night photograph documents a large primary name, three concise service categories, and product imagery along the storefront edges.',
    details: [
      { title: 'Primary name', description: 'Large white lettering reads against a dark background.' },
      { title: 'Category hierarchy', description: 'Three yellow labels organize the deli, coffee, and salad offer.' },
      { title: 'Open entrance view', description: 'Graphics at the sides support the offer while most of the central glass stays open.' },
    ],
    services: [
      { label: 'Storefront signs', href: '/services/storefront-signs' },
      { label: 'Channel letters', href: '/services/channel-letters' },
      { label: 'Window graphics', href: '/services/window-graphics' },
    ],
    quoteHref: '/quote?service=storefront-signs&industry=delis-grocery-stores',
    industryHref: '/industries/delis-grocery-stores',
    narrative: [
      {
        title: 'The visible layout',
        paragraphs: [
          'The sign places the business name in a large, high-contrast line. Beneath it, three smaller yellow category panels communicate deli and grill, coffee shop, and salad bar. A smaller catering line appears above the main wording. Each level carries a different amount of information.',
          'The photograph also shows product imagery along the side areas of the entrance. The central storefront glass leaves a broad view into the store. This provides an example of combining promotional graphics with an open view of the customer space.',
        ],
      },
      {
        title: 'Applying the hierarchy to another store',
        paragraphs: [
          'A mixed-offer store does not need to give every product equal space on its primary sign. Selected categories can help explain the offer, while menus and window images carry the longer product detail.',
          'When planning a similar package, send the category priorities, exact business name, menu and price copy, and labeled window dimensions. The sign format and lighting scope are then reviewed alongside the actual storefront and the desired coverage.',
        ],
      },
    ],
    takeaways: [
      'Make the business name the first reading level.',
      'Use a small set of clear categories to explain a mixed offer.',
      'Choose graphic areas that work with the desired view into the shop.',
    ],
    otherSlugs: ['flatlands-bakery', 'taco-gyro', 'queens-glam-palace'],
  },
  {
    slug: 'queens-glam-palace',
    path: '/case-studies/queens-glam-palace',
    title: 'Queen’s Glam Palace — Storefront Photo Case Study | Epic Signs & Graphics',
    name: 'Queen’s Glam Palace',
    industryLabel: 'BEAUTY SALONS & BARBERSHOPS',
    eyebrow: 'BEAUTY SALONS & BARBERSHOPS · ORIGINAL PORTFOLIO PHOTOGRAPH',
    heroTitle: 'A salon name and service line arranged above the entrance.',
    heroLead: 'An original storefront photograph shows a decorative primary name and a compact service description on a dark fascia.',
    creditNote: 'Original supplied portfolio photograph · Photo-led study of the installed layout and visible graphics.',
    image: {
      src: '/images/queens-glam-photo.webp',
      alt: 'Original photograph of Queen’s Glam Palace salon storefront sign and glass entrance',
    },
    summary: 'An original storefront photograph shows a decorative primary name and a compact service description on a dark fascia.',
    details: [
      { title: 'Primary name', description: 'Decorative pale lettering establishes the salon identity.' },
      { title: 'Service information', description: 'A compact line beneath the name communicates supporting services.' },
      { title: 'Façade context', description: 'The dark sign surface sits within a brick storefront and above the glass entrance.' },
    ],
    services: [
      { label: 'Storefront signs', href: '/services/storefront-signs' },
    ],
    quoteHref: '/quote?service=storefront-signs&industry=beauty-salons',
    industryHref: '/industries/beauty-salons',
    narrative: [
      {
        title: 'The visible layout',
        paragraphs: [
          'The photograph shows a dark fascia with the salon name in decorative lettering. A smaller service line appears below it. The sign is framed by the brick building and sits directly above the entrance glass.',
          'The hierarchy gives the name more visual weight than the list of services. That is a useful planning direction for a salon whose identity includes expressive lettering but still needs to read as a destination.',
        ],
      },
      {
        title: 'Planning a coordinated salon identity',
        paragraphs: [
          'A similar project should consider how the logo lettering will work at the available exterior size and on an interior reception wall. The same name can be adapted for different surfaces without forcing the same proportions or construction into every location.',
          'Window privacy, promotional imagery, and service displays should be planned according to the way the rooms are used. Send the complete service list, brand artwork, wall and pane measurements, and the areas where privacy or clear glass matters.',
        ],
      },
    ],
    takeaways: [
      'Keep the salon name stronger than the supporting service list.',
      'Review decorative lettering at its actual finished scale.',
      'Coordinate the exterior identity with reception and glass requirements.',
    ],
    otherSlugs: ['flatlands-bakery', 'taco-gyro', 'wake-n-bean'],
  },
];

export const GUIDES: GuideRecord[] = [
  {
    slug: 'planning-a-storefront-sign',
    path: '/guides/planning-a-storefront-sign',
    title: 'How to plan a storefront sign before you request a quote | Epic Signs & Graphics',
    categoryLabel: 'Storefront signs',
    readTime: '5 MIN READ',
    shortTitle: 'How to plan a storefront sign before you request a quote',
    summary: 'A practical guide to sign format, storefront photos, glass measurements, artwork, property information, and the decisions that shape a useful sign quote.',
    quoteHref: '/quote?service=storefront-signs',
    serviceLink: { label: 'Explore storefront signs', href: '/services/storefront-signs' },
    introParagraphs: [
      'A sign quote becomes more useful when it describes the whole project. The printed or fabricated piece is one part; the design, existing sign, mounting surface, lighting, access, and installation are other parts. You do not need every answer before contacting Epic, but collecting the right starting information helps the conversation move forward.',
      'Use this guide when opening a business, updating a storefront, or coordinating a sign with an awning and window graphics. Approximate measurements and a few well-chosen photos are enough for an initial review. Clearly label anything that still needs confirmation.',
    ],
    sections: [
      {
        id: 'section-0',
        heading: '1. Start with the message and viewing angle',
        paragraphs: [
          'Write the exact business name and the one thing someone should understand first. Then think about how they approach: across the street, along the sidewalk, from a parking area, or directly toward the entrance. A broad façade sign and a projecting sign may solve different viewing problems.',
          'If your business is open after dark, include that in the brief and say whether lighting is important. This does not automatically mean the entire sign should illuminate. The format, background, and available electrical information all belong in the decision.',
        ],
      },
      {
        id: 'section-1',
        heading: '2. Photograph the location, not only the old sign',
        paragraphs: [
          'Send a straight-on image of the entrance and a wider view showing the surrounding building. Add a side view if the sign projects from the wall or if an awning is part of the work. Close photos are useful for showing the existing cabinet, damaged areas, wall texture, or old graphics.',
          'Do not try to reach an elevated sign just to take a measurement. Safe ground-level photos and approximate dimensions can start the review; final production dimensions and access are confirmed through the project process.',
        ],
        bullets: [
          'Front view of the full sign area and entrance.',
          'Wider street or parking approach view.',
          'Close view of the wall, old sign, and visible condition.',
          'Side view for awnings or projecting elements.',
        ],
      },
      {
        id: 'section-2',
        heading: '3. Record dimensions with units and labels',
        paragraphs: [
          'A measurement such as “12 × 3” is incomplete without units and a description of what was measured. State whether the numbers refer to the available sign area, the old sign, or the desired new piece. Note width and height in a consistent order.',
          'For window graphics, label every pane and record the visible glass size separately. Mark the door, frames, handles, and areas that should stay clear. Awning measurements should identify width, projection, and the visible front or valance dimensions rather than treating the whole structure as a flat rectangle.',
        ],
      },
      {
        id: 'section-3',
        heading: '4. Gather brand files and exact wording',
        paragraphs: [
          'Send a vector logo if available, along with any brand color information. A clear raster logo is also useful for an initial discussion. Keep text in a separate written list so the business name, address, hours, and contact details can be checked without guessing from a photograph.',
          'If you want a new design, describe the visual direction and what must stay consistent with your brand. If the existing layout should remain, say so. The proof stage should confirm text, layout, scale, and production dimensions before the work is approved.',
        ],
      },
      {
        id: 'section-4',
        heading: '5. Identify property, installation, and timing questions',
        paragraphs: [
          'Include the project address, any landlord or property design guidelines, and what you know about mounting or nearby power. Different locations have different approval and installation considerations; the actual scope needs review for the specific sign and site.',
          'State whether you need design, production, installation, removal, or a combination. Add the opening or event date and distinguish a fixed deadline from a preference. A quote should make clear which work is included and which information or approvals still need to be resolved.',
        ],
      },
    ],
    checklist: [
      'Exact business name and primary message.',
      'Project address and front / wider-view photos.',
      'Approximate width × height with units.',
      'Lighting preference and existing sign condition.',
      'Logo files, exact text, and property guidelines.',
      'Requested scope and target date.',
    ],
    otherSlugs: ['vehicle-wrap-coverage', 'print-ready-artwork'],
  },
  {
    slug: 'vehicle-wrap-coverage',
    path: '/guides/vehicle-wrap-coverage',
    title: 'Full wrap, partial wrap, or lettering: choosing vehicle coverage | Epic Signs & Graphics',
    categoryLabel: 'Vehicle wraps',
    readTime: '4 MIN READ',
    shortTitle: 'Full wrap, partial wrap, or lettering: choosing vehicle coverage',
    summary: 'Compare three ways to brand a commercial vehicle, understand the role of the original paint, and prepare useful details for a vehicle wrap or fleet quote.',
    quoteHref: '/quote?service=vehicle-wraps',
    serviceLink: { label: 'Explore vehicle wraps', href: '/services/vehicle-wraps' },
    introParagraphs: [
      'Vehicle branding works best when the coverage supports the message. Full coverage is one option, but a focused partial wrap or clean lettering can also fit a business well. Start with what the customer should recognize, the vehicle you have, and the way you use it.',
      'This comparison is for commercial branding. The exact material, panel coverage, installation requirements, and quote are reviewed for the actual vehicle and its condition.',
    ],
    sections: [
      {
        id: 'section-0',
        heading: 'Lettering: a direct identity and contact message',
        paragraphs: [
          'Lettering places a name, logo, and selected information on the usable panels while leaving most of the paint visible. It can suit a straightforward service-business identity where clarity matters more than large photographic imagery. The design still needs good spacing, contrast, and careful placement.',
          'Keep the main service readable and choose which contact detail deserves priority. A long list of offerings in small type can be difficult to absorb on the road. Side doors and rear doors have different shapes, so the rear should have a deliberate layout rather than a compressed copy of the side.',
        ],
      },
      {
        id: 'section-1',
        heading: 'Partial wrap: graphics and paint working together',
        paragraphs: [
          'A partial wrap covers selected areas with printed graphics and uses the original body color as part of the composition. This can create a strong visual direction while limiting the graphic coverage to the areas where it adds the most value.',
          'The boundary of the graphic matters. Doors, seams, handles, tracks, and wheel arches all affect where a design can start or stop cleanly. Send current photos of the real paint color and body style; a similar vehicle image may have different proportions or panel features.',
        ],
      },
      {
        id: 'section-2',
        heading: 'Full wrap: a broader branded surface',
        paragraphs: [
          'A full commercial wrap uses a broad graphic treatment across the planned body surfaces. It can support a larger brand environment, product images, or a more complete color transformation within the agreed coverage. The specific inclusion of roof, bumpers, trim, or other areas should be confirmed rather than assumed.',
          'More graphic area creates more layout decisions. A strong design can still keep the business name and primary message simple. Discuss surface condition, previous graphics, and preparation early, because those factors affect the work even when the same design is being installed.',
        ],
      },
      {
        id: 'section-3',
        heading: 'Compare coverage without losing the main message',
        paragraphs: [
          'Ask whether each option communicates the same essential information clearly. Then compare the quoted areas, material system, preparation, removal, and installation. Two quotes described as “partial wraps” may cover different panels and include different services.',
          'Budget should guide scope, but the brand hierarchy should stay consistent. If several vehicles are involved, the design can be adapted to their body styles while keeping the name, colors, and main service recognizable. The fleet needs a vehicle-by-vehicle list, not only a total quantity.',
        ],
      },
      {
        id: 'section-4',
        heading: 'Prepare the actual vehicle information',
        paragraphs: [
          'Year, make, model, wheelbase or body style, and current photos help identify the correct template and panel arrangement. Include both sides, the front, and the rear, plus close photos of paint damage, repairs, or existing graphics.',
          'Tell us when each vehicle can be available and whether its daily schedule limits installation time. We can review the design direction and scope with that information, then confirm the production and installation plan.',
        ],
      },
    ],
    checklist: [
      'Vehicle year, make, model, and body style / wheelbase.',
      'Photos of both sides, front, and rear.',
      'Original paint color and known condition issues.',
      'Exact name, services, phone, website, and logo.',
      'Preferred coverage and number of vehicles.',
      'Existing graphics and scheduling requirements.',
    ],
    otherSlugs: ['planning-a-storefront-sign', 'print-ready-artwork'],
  },
  {
    slug: 'print-ready-artwork',
    path: '/guides/print-ready-artwork',
    title: 'A practical artwork checklist for large-format printing | Epic Signs & Graphics',
    categoryLabel: 'Large-format printing',
    readTime: '5 MIN READ',
    shortTitle: 'A practical artwork checklist for large-format printing',
    summary: 'Understand final dimensions, vector logos, image resolution, text accuracy, color expectations and finishing before sending banners, menus, boards or backdrops to print.',
    quoteHref: '/quote?service=large-format-printing',
    serviceLink: { label: 'Explore large-format printing', href: '/services/large-format-printing' },
    introParagraphs: [
      '“High resolution” means little without a finished size and intended use. A file can look sharp on a small screen but show soft images or crowded lettering when enlarged. Artwork review should connect the digital file to the actual banner, board, menu, or display you need.',
      'This checklist helps you collect the useful information before printing. Product-specific bleed, margins, file setup, and material requirements are confirmed for the actual job.',
    ],
    sections: [
      {
        id: 'section-0',
        heading: '1. State the final dimensions, units, and quantity',
        paragraphs: [
          'Provide width × height and say whether the size is in inches, feet, or another unit. Also state whether it is the final trim size, the visible area inside a frame, or the full material size. A 4-foot by 8-foot banner and a 4-inch by 8-inch print are very different jobs, even if the proportions match.',
          'When you need more than one size, list each version. A wide layout resized into a tall format may need a new arrangement of images and text. Include quantity, indoor or outdoor use, and the viewing distance so the print specification can be reviewed in context.',
        ],
      },
      {
        id: 'section-1',
        heading: '2. Separate vector artwork from photographic detail',
        paragraphs: [
          'Vector artwork describes shapes and is useful for logos, lettering, and line graphics. Raster images contain pixels, so the detail available at the final size depends on the source file. A logo embedded as a small image inside a PDF does not become vector just because the outer file is a PDF.',
          'Send the original source files where available, rather than a screenshot of the design. If all you have is a picture, we can review it and explain what preparation may be needed. Any recreation or adjustment should preserve the approved design direction and exact wording.',
        ],
      },
      {
        id: 'section-2',
        heading: '3. Evaluate resolution at the output size',
        paragraphs: [
          'Changing the DPI label alone does not add detail to an image. The actual pixel dimensions, enlargement, and viewing distance determine how the photographic parts will appear. Large backdrops and distant-view banners do not necessarily need the same file setup as a small print viewed close up.',
          'Tell us the finished size before requesting an upscale or export. We can assess the actual artwork and identify low-resolution components. If the source cannot support the desired result, a better image or a revised layout may be more useful than enlarging the same pixels again.',
        ],
      },
      {
        id: 'section-3',
        heading: '4. Leave space for trimming and finishing',
        paragraphs: [
          'Text and logos need room around the edges. A hem, grommet, frame, stand, or mount can affect the visible design area. The correct safe margin and bleed depend on the product, so confirm the finishing before finalizing the artwork.',
          'Think about the finished environment as well. On an event backdrop, people may cover the lower center of the design. On a menu, the smallest prices still need to read at the intended distance. On a window, frames and door hardware interrupt the image. These are layout decisions, not simply export settings.',
        ],
      },
      {
        id: 'section-4',
        heading: '5. Proof the text and discuss color expectations',
        paragraphs: [
          'Check business names, phone numbers, URLs, prices, dates, and language-specific characters. Provide exact copy in writing and review the final production proof. A proof confirms the design; it is not an opportunity to assume missing information will be corrected automatically.',
          'A screen and a printed surface display color differently. If a color match is critical, include your brand specifications and discuss samples or the appropriate review method. Material, lighting, and finish affect the appearance, so color expectations should be addressed before a large run.',
        ],
      },
    ],
    checklist: [
      'Final width × height, units, quantity, and placement.',
      'Original artwork, linked images, and available vector logo.',
      'Exact text, contact details, dates, and prices.',
      'Specified display hardware and finishing.',
      'Required date and pickup / delivery / installation scope.',
      'Any color-critical requirements for review.',
    ],
    otherSlugs: ['planning-a-storefront-sign', 'vehicle-wrap-coverage'],
  },
];
