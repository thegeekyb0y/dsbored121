import { BeforeAfter } from "@/components/marketing/before-after";
import { Faq } from "@/components/marketing/faq";
import { FeatureBento } from "@/components/marketing/feature-bento";
import { HowItWorks } from "@/components/marketing/features";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { ProductDemo } from "@/components/marketing/product-demo";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";

export default function LandingPage() {
  return (
    <div className="landing-light min-h-screen bg-bg text-text">
      <SiteNav />
      <main>
        <Hero />
        <FeatureBento />
        <div className="bg-black">
          <BeforeAfter />
          <HowItWorks />
        </div>
        <ProductDemo />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
