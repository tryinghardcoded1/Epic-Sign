import { resolveAsset } from '../data/assets';
import { FinalCtaStrip } from '../components/SharedSections';

export function AboutPage() {
  const pillars = [
    {
      title: 'Start with the setting',
      description:
        'We consider the façade, glass, wall, or vehicle before choosing a production format.',
    },
    {
      title: 'Make the message readable',
      description:
        'Good hierarchy and accurate wording matter as much as the graphics around them.',
    },
    {
      title: 'Confirm the details',
      description:
        'Proofs, dimensions, materials, and installation scope belong in the project conversation before production.',
    },
  ];

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {/* Intro Hero matching about.png */}
      <section className="bg-white pt-16 pb-14 lg:pt-20 lg:pb-16">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            EPIC SIGNS &amp; GRAPHICS INC.
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.02] tracking-[-0.04em] text-[#071D3D] mb-6">
            <span className="block">Local roots.</span>
            <span className="block text-[#0C65B5]">Lasting impressions.</span>
          </h1>
          <p className="text-[18px] leading-[1.6] text-[#52677B] max-w-[600px]">
            A Brooklyn sign and graphics business helping shops, organizations, and commercial
            fleets turn their identity into something people can see.
          </p>
        </div>
      </section>

      {/* Family Shop History Split */}
      <section className="bg-white pb-20 lg:pb-24">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 motion-reveal">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-[#EEF5F9] border border-[#DCE5EE]">
              <div className="motion-media-scale w-full h-full">
                <img
                  src={resolveAsset('/images/awning.webp')}
                  alt="Brooklyn awning project rendering"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5]">
              A FAMILY SHOP, EVOLVING
            </p>
            <h2 className="text-[32px] lg:text-[42px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D]">
              Built on a history
              <br />
              of making things.
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#52677B]">
              Our family shop began as Famous Signs in 1992. The business later became Rapid Signs,
              and today carries the Epic Signs &amp; Graphics name.
            </p>
            <p className="text-[16px] leading-[1.65] text-[#52677B]">
              The name has evolved. The work still starts with understanding the customer’s
              business, the surface, and the finished result they need.
            </p>
            <p className="text-[12px] text-[#52677B] pt-1">Image: project rendering</p>
          </div>
        </div>
      </section>

      {/* Design. Produce. Install. */}
      <section className="bg-white border-t border-[#DCE5EE] py-20">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                THE WHOLE PROJECT
              </p>
              <h2 className="text-[32px] lg:text-[41px] font-bold leading-[1.07] tracking-[-0.04em] text-[#071D3D]">
                Design. Produce. Install.
              </h2>
            </div>
            <p className="text-[15px] leading-[1.6] text-[#52677B] max-w-[360px]">
              From artwork to the physical piece, each decision should support a clear, useful
              result.
            </p>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((pillar) => (
              <div key={pillar.title} className="border-t-2 border-[#0C65B5] pt-5">
                <h3 className="text-[20px] font-bold text-[#071D3D] mb-2">{pillar.title}</h3>
                <p className="text-[15px] leading-[1.6] text-[#52677B]">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaStrip />
    </main>
  );
}
