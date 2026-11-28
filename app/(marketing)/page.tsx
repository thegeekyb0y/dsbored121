import { Faq } from "@/components/marketing/faq";
import { Features, HowItWorks } from "@/components/marketing/features";
import { Hero } from "@/components/marketing/hero";
import { SiteNav } from "@/components/marketing/site-nav";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <SiteNav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Faq />
      </main>
    </div>
  );
}
