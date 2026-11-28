import { Hero } from "@/components/marketing/hero";
import { SiteNav } from "@/components/marketing/site-nav";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <SiteNav />
      <main>
        <Hero />
      </main>
    </div>
  );
}
