import { Faq } from "@/components/marketing/faq";
import { Features, HowItWorks } from "@/components/marketing/features";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { ProductDemo } from "@/components/marketing/product-demo";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <SiteNav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <ProductDemo />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
