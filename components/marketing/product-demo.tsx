import { Reveal } from "@/components/motion/reveal";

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
