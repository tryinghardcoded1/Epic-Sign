import type { PrintProductDefinition } from '../types/site';

/**
 * Exact Print Shop option catalog matching the six captured Print Shop dialogs verbatim.
 * No prices or payment checkout — pricing is confirmed by quote.
 */
export const PRINT_SHOP_PRODUCTS: PrintProductDefinition[] = [
  {
    id: 'vinyl-banners',
    name: 'Vinyl banners',
    kicker: 'Events & promotions',
    shortDesc: 'A big, clear message for your business, promotion, or event.',
    illustrationAlt: 'vinyl banners product illustration',
    unit: 'ft',
    allowsCustomSize: true,
    sizeOptions: ['6 × 2 ft', '6 × 3 ft', '8 × 3 ft', '8 × 4 ft', 'Custom size'],
    defaultSize: '6 × 2 ft',
    selectFields: [
      {
        key: 'finishing',
        label: 'Finishing',
        options: [
          'Hems + grommets',
          'Trimmed edges',
          'Pole pockets — details in notes',
          'Help me choose',
        ],
        defaultValue: 'Hems + grommets',
      },
    ],
    note: 'Include the hanging method and any special finishing. All dimensions below are width × height.',
  },
  {
    id: 'mesh-banners',
    name: 'Mesh banners',
    kicker: 'Outdoor graphics',
    shortDesc: 'Printed mesh for fence graphics, outdoor displays, and larger messages.',
    illustrationAlt: 'mesh banners product illustration',
    unit: 'ft',
    allowsCustomSize: true,
    sizeOptions: ['6 × 2 ft', '6 × 3 ft', '8 × 3 ft', '8 × 4 ft', 'Custom size'],
    defaultSize: '6 × 2 ft',
    selectFields: [
      {
        key: 'finishing',
        label: 'Finishing',
        options: ['Hems + grommets', 'Trimmed edges', 'Help me choose'],
        defaultValue: 'Hems + grommets',
      },
    ],
    note: 'Tell us where the banner will hang and how it will be attached. Final material and installation scope are reviewed with the quote.',
  },
  {
    id: 'corrugated-plastic-signs',
    name: 'Corrugated plastic signs',
    kicker: 'Panels & yard signs',
    shortDesc: 'Lightweight sign panels for events, directions, and business promotions.',
    illustrationAlt: 'corrugated plastic signs product illustration',
    unit: 'in',
    allowsCustomSize: true,
    sizeOptions: ['24 × 18 in', '18 × 24 in', '36 × 24 in', '48 × 24 in', 'Custom size'],
    defaultSize: '24 × 18 in',
    selectFields: [
      {
        key: 'printedSides',
        label: 'Printed sides',
        options: ['Single-sided', 'Double-sided'],
        defaultValue: 'Single-sided',
      },
      {
        key: 'hardware',
        label: 'Stakes / hardware',
        options: ['Panels only', 'Include compatible stakes', 'Help me choose'],
        defaultValue: 'Panels only',
      },
    ],
    note: 'Panel thickness, stake compatibility, and any mounting requirements are confirmed with your quote.',
  },
  {
    id: 'retractable-banners',
    name: 'Retractable banners',
    kicker: '33″ or 36″ wide',
    shortDesc: 'A portable display for reception areas, events, and presentations.',
    illustrationAlt: 'retractable banners product illustration',
    unit: 'in',
    allowsCustomSize: false,
    sizeOptions: ['33 in wide', '36 in wide'],
    defaultSize: '33 in wide',
    selectFields: [
      {
        key: 'displayPackage',
        label: 'Display package',
        options: [
          'Print + retractable stand',
          'Replacement print — existing stand',
          'Help me choose',
        ],
        defaultValue: 'Print + retractable stand',
      },
    ],
    note: 'Choose the display width. The artwork height and template are confirmed for the selected stand. For replacement prints, include the stand model.',
  },
  {
    id: 'sidewalk-signs',
    name: 'Sidewalk signs (Signicade)',
    kicker: 'Frames & replacement panels',
    shortDesc: 'Put your message along the customer’s path with a freestanding display.',
    illustrationAlt: 'sidewalk signs product illustration',
    unit: 'in',
    allowsCustomSize: true,
    sizeOptions: ['24 × 36 in panel requested', 'Custom size'],
    defaultSize: '24 × 36 in panel requested',
    selectFields: [
      {
        key: 'needType',
        label: 'What do you need?',
        options: [
          'Frame + printed panels',
          'Replacement panels only',
          'Help me choose a frame',
        ],
        defaultValue: 'Frame + printed panels',
      },
      {
        key: 'displayFaces',
        label: 'Display faces',
        options: ['Two display faces', 'One display face'],
        defaultValue: 'Two display faces',
      },
    ],
    note: 'The exact Signicade model, panel fit, frame availability, and panel count are confirmed before production. Quantity means complete requested sets.',
    quantityHint: 'complete requested sets',
  },
  {
    id: 'vehicle-magnets',
    name: 'Vehicle magnets',
    kicker: 'Individual magnets',
    shortDesc: 'Business names, logos, and contact details on removable magnetic panels.',
    illustrationAlt: 'vehicle magnets product illustration',
    unit: 'in',
    allowsCustomSize: true,
    sizeOptions: ['18 × 12 in', '24 × 12 in', '24 × 18 in', 'Custom size'],
    defaultSize: '18 × 12 in',
    selectFields: [
      {
        key: 'cornerStyle',
        label: 'Corner style',
        options: ['Rounded corners', 'Square corners', 'Help me choose'],
        defaultValue: 'Rounded corners',
      },
    ],
    note: 'Quantity means individual magnets; choose 2 for a pair. Tell us the vehicle and proposed mounting area so suitability can be reviewed.',
    quantityHint: 'individual magnets (choose 2 for a pair)',
  },
];

export function getPrintProductById(id: string): PrintProductDefinition | undefined {
  return PRINT_SHOP_PRODUCTS.find((p) => p.id === id);
}
