/**
 * Asset resolution map for Epic Signs & Graphics.
 * Maps every reference `/images/...` path to the exact authentic user-uploaded photo
 * (in `/public/assets/aistudio/` or `/public/images/`), local SVG diagrams/logos, or
 * fallback studio photography.
 *
 * All 47 portfolio projects now resolve to their exact verified user-supplied image.
 * Optional remote Firebase Storage URL overrides can be supplied via `registerRemoteAssetMap`
 * once Firebase Storage is configured and images are uploaded.
 */

const EXACT_LOCAL_FILES: Record<string, string> = {
  // Logos & diagrams
  '/images/epic-signs-logo-dark.svg': '/images/epic-signs-logo-dark.svg',
  '/images/epic-signs-logo-light.svg': '/images/epic-signs-logo-light.svg',
  '/images/blade-sign-diagram.svg': '/images/blade-sign-diagram.png',
  '/images/frosted-film-diagram.svg': '/images/frosted-film-diagram.svg',

  // 1. AAA Pro Construction (side + real rear view)
  '/images/aaa-pro-construction.webp': '/assets/aistudio/img.png02_4d6723b9.webp',
  '/images/aaa-pro-construction-2.webp': '/images/aaa-pro-construction-2.png',
  '/images/aaa-pro-construction-thumb.webp': '/assets/aistudio/img.png02_4d6723b9.webp',

  // 2. Momo Bros food truck
  '/images/momo-bros-food-truck.webp': '/assets/aistudio/img.png03_44089655.webp',
  '/images/momo-bros-food-truck-2.webp': '/assets/aistudio/img.png03_44089655.webp',
  '/images/momo-bros-food-truck-thumb.webp': '/assets/aistudio/img.png03_44089655.webp',

  // 3. Karir Air Conditioning
  '/images/karir-hvac-lettering.webp': '/assets/aistudio/img.png04_71103a93.webp',
  '/images/karir-hvac-lettering-2.webp': '/assets/aistudio/img.png04_71103a93.webp',
  '/images/karir-hvac-lettering-thumb.webp': '/assets/aistudio/img.png04_71103a93.webp',

  // 4. K&K Convenience
  '/images/kk-convenience.webp': '/assets/aistudio/img.png05_8cd469a0.webp',
  '/images/kk-convenience-thumb.webp': '/assets/aistudio/img.png05_8cd469a0.webp',

  // 5. Fire Safety vehicle graphics
  '/images/fire-safety-wrap.webp': '/assets/aistudio/img.png06_e8ef2d42.webp',
  '/images/fire-safety-wrap-thumb.webp': '/assets/aistudio/img.png06_e8ef2d42.webp',

  // 6. Fraser Electric
  '/images/fraser-electric.webp': '/assets/aistudio/img.png07_3b9eedbe.webp',
  '/images/fraser-electric-thumb.webp': '/assets/aistudio/img.png07_3b9eedbe.webp',

  // 7. Filly Luv storefront sign
  '/images/filly-luv-sign.webp': '/assets/aistudio/img.png08_ff13ec17.webp',
  '/images/filly-luv-sign-thumb.webp': '/assets/aistudio/img.png08_ff13ec17.webp',

  // 8. King’s Upholstery vehicle graphics
  '/images/kings-upholstery.webp': '/assets/aistudio/img.png09_14ab7d69.webp',
  '/images/kings-upholstery-2.webp': '/assets/aistudio/img.png09_14ab7d69.webp',
  '/images/kings-upholstery-thumb.webp': '/assets/aistudio/img.png09_14ab7d69.webp',

  // 9. Big Rose Construction (side + real front quarter view)
  '/images/big-rose-construction.webp': '/assets/aistudio/img.png10_cd32f80f.webp',
  '/images/big-rose-construction-2.webp': '/images/big-rose-construction-2.png',
  '/images/big-rose-construction-thumb.webp': '/assets/aistudio/img.png10_cd32f80f.webp',

  // 10. J&A Corp. plumbing lettering
  '/images/ja-corp-plumbing.webp': '/assets/aistudio/img.png11_b0b1be91.webp',
  '/images/ja-corp-plumbing-2.webp': '/assets/aistudio/img.png11_b0b1be91.webp',
  '/images/ja-corp-plumbing-thumb.webp': '/assets/aistudio/img.png11_b0b1be91.webp',

  // 11. Juniper truck lettering
  '/images/juniper-truck-lettering.webp': '/assets/aistudio/img.png12_79da8559.webp',
  '/images/juniper-truck-lettering-thumb.webp': '/assets/aistudio/img.png12_79da8559.webp',

  // 12. TC Electric rear graphics
  '/images/tc-electric.webp': '/assets/aistudio/img.png13_4cd53c59.webp',
  '/images/tc-electric-thumb.webp': '/assets/aistudio/img.png13_4cd53c59.webp',

  // 13. M. Bhuiyan Construction
  '/images/m-bhuiyan-construction.webp': '/assets/aistudio/img.png14_fa7aadb3.webp',
  '/images/m-bhuiyan-construction-thumb.webp': '/assets/aistudio/img.png14_fa7aadb3.webp',

  // 14. Nexon Security
  '/images/nexon-security.webp': '/assets/aistudio/img.png15_c42fe757.webp',
  '/images/nexon-security-thumb.webp': '/assets/aistudio/img.png15_c42fe757.webp',

  // 15. Riggers Construction rear lettering
  '/images/riggers-construction.webp': '/assets/aistudio/img.png16_7c6fa002.webp',
  '/images/riggers-construction-thumb.webp': '/assets/aistudio/img.png16_7c6fa002.webp',

  // 16. Mexican emblem vehicle decal
  '/images/mexican-emblem-decal.webp': '/assets/aistudio/img.png17_636e9dac.webp',
  '/images/mexican-emblem-decal-thumb.webp': '/assets/aistudio/img.png17_636e9dac.webp',

  // 17. A-1 Paris Construction
  '/images/a1-paris-construction.webp': '/assets/aistudio/img.png18_4406ecdd.webp',
  '/images/a1-paris-construction-thumb.webp': '/assets/aistudio/img.png18_4406ecdd.webp',

  // 18. Fish market delivery van (Avner's Fish Market)
  '/images/fish-market-van.webp': '/assets/aistudio/img.png19_ca6744de.webp',
  '/images/fish-market-van-thumb.webp': '/assets/aistudio/img.png19_ca6744de.webp',

  // 19. Godfrey’s Air Conditioning
  '/images/godfreys-hvac.webp': '/assets/aistudio/img.png20_6eb66490.webp',
  '/images/godfreys-hvac-thumb.webp': '/assets/aistudio/img.png20_6eb66490.webp',

  // 20. Cricket campaign bus graphics
  '/images/cricket-bus-campaign.webp': '/assets/aistudio/img.png21_2d7d5f8d.webp',
  '/images/cricket-bus-campaign-2.webp': '/assets/aistudio/img.png21_2d7d5f8d.webp',
  '/images/cricket-bus-campaign-thumb.webp': '/assets/aistudio/img.png21_2d7d5f8d.webp',

  // 21. Ambulette rear identification
  '/images/ambulette-rear-lettering.webp': '/assets/aistudio/img.png22_9e84f6d5.webp',
  '/images/ambulette-rear-lettering-thumb.webp': '/assets/aistudio/img.png22_9e84f6d5.webp',

  // 22. Just Dip It Toveling Service
  '/images/toveling-service.webp': '/assets/aistudio/img.png23_359cfa8f.webp',
  '/images/toveling-service-thumb.webp': '/assets/aistudio/img.png23_359cfa8f.webp',

  // 23. Fahad campaign vehicle decal
  '/images/fahad-campaign-decal.webp': '/assets/aistudio/img.png24_22649a79.webp',
  '/images/fahad-campaign-decal-thumb.webp': '/assets/aistudio/img.png24_22649a79.webp',

  // 24. Audi red stripe accents
  '/images/audi-red-stripes.webp': '/assets/aistudio/img.png25_b88d5625.webp',
  '/images/audi-red-stripes-thumb.webp': '/assets/aistudio/img.png25_b88d5625.webp',

  // 25. Pest-control van lettering
  '/images/pest-service-van.webp': '/assets/aistudio/img.png26_ee2e909a.webp',
  '/images/pest-service-van-thumb.webp': '/assets/aistudio/img.png26_ee2e909a.webp',

  // 26. New York Unique Contracting
  '/images/new-york-unique.webp': '/assets/aistudio/img.png27_d8177d89.webp',
  '/images/new-york-unique-thumb.webp': '/assets/aistudio/img.png27_d8177d89.webp',

  // 27. Team Jesus windshield lettering
  '/images/team-jesus-lettering.webp': '/assets/aistudio/img.png28_65d83e10.webp',
  '/images/team-jesus-lettering-thumb.webp': '/assets/aistudio/img.png28_65d83e10.webp',

  // 28. Up To D Time windshield decal
  '/images/up-to-d-time.webp': '/assets/aistudio/img.png29_d631bd32.webp',
  '/images/up-to-d-time-thumb.webp': '/assets/aistudio/img.png29_d631bd32.webp',

  // 29. Soupreme Mobile Detailing
  '/images/soupreme-mobile-detailing.webp': '/assets/aistudio/img.png30_a5641da5.webp',
  '/images/soupreme-mobile-detailing-thumb.webp': '/assets/aistudio/img.png30_a5641da5.webp',

  // 30. BOB Construction & Plumbing
  '/images/bob-construction.webp': '/assets/aistudio/img.png31_8c8c1d9a.webp',
  '/images/bob-construction-thumb.webp': '/assets/aistudio/img.png31_8c8c1d9a.webp',

  // 31. Epic Signs & Graphics vehicle
  '/images/epic-branded-vehicle.webp': '/assets/aistudio/img.png32_e7b4e492.webp',
  '/images/epic-branded-vehicle-thumb.webp': '/assets/aistudio/img.png32_e7b4e492.webp',

  // 32. Custom hood script graphic
  '/images/hood-script-decal.webp': '/assets/aistudio/img.png33_d7d3d91d.webp',
  '/images/hood-script-decal-thumb.webp': '/assets/aistudio/img.png33_d7d3d91d.webp',

  // 33. Fitzroy Plumbing car graphics
  '/images/fitzroy-car-graphics.webp': '/assets/aistudio/img.png34_807af661.webp',
  '/images/fitzroy-car-graphics-thumb.webp': '/assets/aistudio/img.png34_807af661.webp',

  // 34. Chef-themed food truck graphics
  '/images/food-truck-chef-graphics.webp': '/assets/aistudio/img.png35_155c13bb.webp',
  '/images/food-truck-chef-graphics-thumb.webp': '/assets/aistudio/img.png35_155c13bb.webp',

  // 35. Flatlands Bakery
  '/images/flatlands-bakery-photo.webp': '/assets/aistudio/img.png36_82059c5e.webp',

  // 36. Taco & Gyro
  '/images/taco-gyro-photo.webp': '/assets/aistudio/img.png37_3d9be262.webp',

  // 37. Wake ’n Bean
  '/images/wake-n-bean-photo.webp': '/assets/aistudio/img.png38_17ab5bd8.webp',

  // 38. Queen’s Glam Palace / Bee's Glam Palace
  '/images/queens-glam-photo.webp': '/assets/aistudio/img.png39_bd6b5bd6.webp',

  // 39. Moha’s Café & Grill
  '/images/storefront.webp': '/assets/aistudio/img.png40_b222048d.webp',

  // 40. Dimensional brand presence
  '/images/letters.webp': '/assets/aistudio/img.png41_bfb391ea.webp',

  // 41. Brooklyn Church of God
  '/images/awning.webp': '/assets/aistudio/img.png42_56c9a513.webp',

  // 42. Brick Tech Contracting
  '/images/bricktech.webp': '/assets/aistudio/img.png43_91a2b385.webp',

  // 43. Foam Flex Auto Detailing
  '/images/foamflex.webp': '/assets/aistudio/img.png44_ebaed721.webp',

  // 44. Fresh food, front and center
  '/images/windows.webp': '/assets/aistudio/img.png45_07a75ecd.webp',

  // 45. A coordinated print suite
  '/images/printing.webp': '/assets/aistudio/img.png46_1a79b89a.webp',

  // 46. The brand comes inside
  '/images/interior.webp': '/assets/aistudio/img.png47_47805c16.webp',

  // 47. Capernaum Church recognition
  '/images/plaque.webp': '/assets/aistudio/img.png48_3acc2446.webp',
};

const FALLBACK_BY_DOMAIN: Record<string, string> = {
  '/images/labranche-sign-photo.webp': '/images/fallback-storefront.jpg',
};

const REMOTE_ASSET_OVERRIDES: Record<string, string> = {};

export function registerRemoteAssetMap(map: Record<string, string>): void {
  Object.assign(REMOTE_ASSET_OVERRIDES, map);
}

export function resolveAsset(referenceSrc: string): string {
  if (REMOTE_ASSET_OVERRIDES[referenceSrc]) {
    return REMOTE_ASSET_OVERRIDES[referenceSrc];
  }
  if (referenceSrc.startsWith('/assets/aistudio/') || /^https?:\/\//.test(referenceSrc)) {
    return referenceSrc;
  }
  if (EXACT_LOCAL_FILES[referenceSrc]) {
    return EXACT_LOCAL_FILES[referenceSrc];
  }
  if (FALLBACK_BY_DOMAIN[referenceSrc]) {
    return FALLBACK_BY_DOMAIN[referenceSrc];
  }
  return '/images/fallback-vehicle.jpg';
}

export function isRealAttachedAsset(referenceSrc: string): boolean {
  return (
    Boolean(REMOTE_ASSET_OVERRIDES[referenceSrc]) ||
    referenceSrc.startsWith('/assets/aistudio/') ||
    Boolean(EXACT_LOCAL_FILES[referenceSrc])
  );
}

export const PORTFOLIO_ASSET_ENTRIES: Array<{ referenceSrc: string; localSrc: string }> =
  Object.entries(EXACT_LOCAL_FILES)
    .filter(([ref]) => ref.endsWith('.webp'))
    .map(([referenceSrc, localSrc]) => ({ referenceSrc, localSrc }));

export const MISSING_REFERENCE_ASSETS: string[] = [
  '/images/labranche-sign-photo.webp',
];
