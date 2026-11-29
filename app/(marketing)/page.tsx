import { BeforeAfter } from "@/components/marketing/before-after";
import { Faq } from "@/components/marketing/faq";
import { FeatureBento } from "@/components/marketing/feature-bento";
import { HowItWorks } from "@/components/marketing/features";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { ProductDemo } from "@/components/marketing/product-demo";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";

async function getGitHubStars(): Promise<number | null> {
  try {
    const response = await fetch(
      "https://api.github.com/repos/thegeekyb0y/dsbored121",
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(2500),
      }
    );

    if (!response.ok) return null;

    const data = (await response.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number"
      ? data.stargazers_count
      : null;
  } catch {
    return null;
  }
}

export default async function LandingPage() {
  const stars = await getGitHubStars();

  return (
    <div className="landing-light min-h-screen bg-bg text-text">
      <SiteNav stars={stars} />
      <main>
        <Hero />
        <FeatureBento />
        <div
          id="difference"
          className="relative overflow-hidden"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #0b4a7a 0%, #0e7ce0 35%, #2e9bff 75%, #5fb6ff 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 size-[20rem] rounded-full md:-right-40 md:-top-48 md:size-[36rem]"
            style={{
              background:
                "radial-gradient(circle, rgba(34,211,238,0.5), transparent 65%)",
            }}
          />
          <div className="relative">
            <BeforeAfter />
            <HowItWorks />
          </div>
        </div>
        <ProductDemo />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter stars={stars} />
    </div>
  );
}
