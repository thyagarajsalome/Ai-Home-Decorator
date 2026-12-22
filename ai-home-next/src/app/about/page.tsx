import { Metadata } from "next";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.aihomedecorator.twa";

export const metadata: Metadata = {
  title: "About AI Home Decorator — Editorial Mission & US Design Standards",
  description:
    "Learn about AI Home Decorator's editorial standards, US building/lighting specification methodology, free room calculators, and interior design guides for American homeowners.",
  alternates: {
    canonical: "https://aihomedecorator.com/about",
  },
  openGraph: {
    title: "About AI Home Decorator",
    description:
      "Our mission, US-focused editorial methodology, free homeowner calculators, and printable renovation guides.",
    url: "https://aihomedecorator.com/about",
    type: "website",
  },
};

const About: React.FC = () => {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About AI Home Decorator",
    url: "https://aihomedecorator.com/about",
    mainEntity: {
      "@type": "Organization",
      name: "AI Home Decorator",
      url: "https://aihomedecorator.com",
      logo: "https://aihomedecorator.com/brand/logo.jpg",
      email: "contactaihomedecorator@gmail.com",
      sameAs: [
        "https://www.pinterest.com/aihomedecorator/",
        PLAY_STORE_URL,
      ],
    },
  };

  return (
    <div className="min-h-[75vh] max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-[#382A22]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <div className="bg-white rounded-3xl shadow-sm p-8 md:p-12 border border-[#F1E4D5]">
        
        {/* Brand header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#FCD7BA]">
            <Image
              src="/brand/logo.jpg"
              alt="AI Home Decorator"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#4A2508] font-heading">
              About AI Home Decorator
            </h1>
            <p className="text-xs font-bold text-[#E87A1E] uppercase tracking-wider">
              DESIGN &bull; DECORATE &bull; VISUALIZE
            </p>
          </div>
        </div>

        <div className="space-y-6 text-[#5C3314] leading-relaxed text-sm md:text-base">
          <p>
            Welcome to <strong>AI Home Decorator</strong>! Our mission is to give homeowners, renters, and renovators across the United States practical, accurate interior design resources—from free room planning calculators and local climate guides to expert lighting and painting playbooks.
          </p>
          <p>
            Every guide on this site is built specifically for American homes using imperial measurements (feet, inches, gallons, lumens), USD market cost benchmarks, and widely available US retail specifications (such as Lutron, Sherwin-Williams, and Benjamin Moore).
          </p>

          <div className="border-t border-[#F1E4D5] my-8"></div>

          <h2 className="text-2xl font-black text-[#4A2508] mb-4 font-heading">
            Our Editorial &amp; Planning Standards
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#FFFBF7] border border-[#F1E4D5]">
              <span className="inline-block w-8 h-8 rounded-lg bg-[#FEEDDF] border border-[#F8B98B] text-[#8D3D10] font-black text-center leading-8 mb-3">1</span>
              <h3 className="text-base font-bold text-[#4A2508] mb-1.5 font-heading">US Code &amp; Standards</h3>
              <p className="text-xs text-[#6D5D53]">
                Lighting, paint, and room clearance guidance aligns with standard US residential practices (NEC, Title 24 concepts, and IES foot-candle targets).
              </p>
            </div>
            
            <div className="p-5 rounded-2xl bg-[#FFFBF7] border border-[#F1E4D5]">
              <span className="inline-block w-8 h-8 rounded-lg bg-[#FEEDDF] border border-[#F8B98B] text-[#8D3D10] font-black text-center leading-8 mb-3">2</span>
              <h3 className="text-base font-bold text-[#4A2508] mb-1.5 font-heading">Real Cost Ranges</h3>
              <p className="text-xs text-[#6D5D53]">
                Project estimates reflect regional US labor tiers and material pricing so you can budget accurately before hiring contractors.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFBF7] border border-[#F1E4D5]">
              <span className="inline-block w-8 h-8 rounded-lg bg-[#FEEDDF] border border-[#F8B98B] text-[#8D3D10] font-black text-center leading-8 mb-3">3</span>
              <h3 className="text-base font-bold text-[#4A2508] mb-1.5 font-heading">Actionable Tools</h3>
              <p className="text-xs text-[#6D5D53]">
                Explore free lumen, recessed can spacing, and paint gallon calculators alongside downloadable printable PDF guides.
              </p>
            </div>
          </div>

          <div className="border-t border-[#F1E4D5] my-8"></div>

          {/* Resources CTA card */}
          <div className="p-6 rounded-2xl bg-[#FEEDDF]/60 border border-[#F8B98B] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#4A2508]">
                Start Planning Your Next Room Project
              </h3>
              <p className="text-xs text-[#6D5D53] mt-1">
                Try our free calculators, browse 30+ expert guides, or download printable US playbooks.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <Link href="/tools" className="btn-brand-primary px-4 py-2 text-xs font-black">
                Calculators →
              </Link>
              <Link href="/tips" className="btn-brand-secondary px-4 py-2 text-xs font-bold">
                Tips &amp; Guides
              </Link>
            </div>
          </div>

          <p className="text-xs text-[#6D5D53]">
            Questions, corrections, or editorial feedback? Reach us anytime at{" "}
            <a href="mailto:contactaihomedecorator@gmail.com" className="text-[#E87A1E] font-bold underline">
              contactaihomedecorator@gmail.com
            </a>.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7A4B27]">
            <Link href="/" className="hover:text-[#E87A1E] font-bold">&larr; Back to Home</Link>
            <div className="flex items-center gap-4">
              <Link href="/guide" className="hover:text-[#E87A1E] font-bold">Style Guides</Link>
              <Link href="/store" className="hover:text-[#E87A1E] font-bold">Design Store</Link>
              <Link href="/usa" className="hover:text-[#E87A1E] font-bold">US Cities &rarr;</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
