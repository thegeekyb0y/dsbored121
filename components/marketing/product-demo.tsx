import { Reveal } from "@/components/motion/reveal";
import { Play } from "lucide-react";

/**
 * Third-party Supademo player. Lazy-loaded and isolated in its own section so
 * it cannot block the hero or the feature grid.
 */
export function ProductDemo() {
  return (
    <section id="demo" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              Interactive demo
            </p>
            <h2 className="mt-3 text-display-2 font-semibold text-text">
              See Kraked in action
            </h2>
            <p className="mt-4 text-body text-text-2">
              A short walkthrough of rooms, the timer and the weekly view — no
              sign-in required.
            </p>
          </div>
        </Reveal>

        <div className="mx-auto mt-10 w-full max-w-4xl">
          <div className="relative aspect-[1.96] w-full overflow-hidden rounded-panel border border-line bg-surface-2 shadow-lift">
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-[color:var(--accent-vivid)] text-[color:var(--cta-ink)] shadow-[0_10px_30px_-12px_var(--accent-vivid)]">
                <Play className="size-5 fill-current" />
              </span>
              <p className="text-label text-text-2">
                Interactive walkthrough · 60 seconds
              </p>
            </div>
            <iframe
              src="https://app.supademo.com/embed/cmjlfhd0f4plw3zz27vf827ia?embed_v=2"
              title="Master focused study sessions with Kraked"
              loading="lazy"
              allow="clipboard-write"
              className="absolute inset-0 size-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
