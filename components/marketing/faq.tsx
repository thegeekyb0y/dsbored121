"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { ArrowUpRight } from "kubai-icons-react/line";

import { Reveal } from "@/components/motion/reveal";
import { spring, tween } from "@/lib/motion";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    question: "Is Kraked free?",
    answer:
      "Yes. Rooms, timers, analytics and tasks are all available without a paid plan.",
  },
  {
    question: "Do I need an account to join a room?",
    answer:
      "Yes. Rooms are private to their members, so you sign in with Google first and then join with the six-character code.",
  },
  {
    question: "How is study time measured?",
    answer:
      "The timer records starts, pauses, resumes and stops. Only the running time counts toward your totals, and every session is stored against a subject.",
  },
  {
    question: "Can I use Pomodoro instead of a plain stopwatch?",
    answer:
      "Both modes are built in. Switch at any point in a session; the time is recorded the same way.",
  },
  {
    question: "Does it work on mobile?",
    answer:
      "Yes. The timer, rooms and stats are responsive down to small phones, and reduced-motion preferences are respected throughout.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section id="faq" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto grid w-full max-w-content gap-10 px-6 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 md:py-24">
        <Reveal className="self-start lg:sticky lg:top-28">
          <div>
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              FAQ
            </p>
            <h2 className="mt-3 text-balance text-display-2 font-semibold text-text">
              Questions, answered
            </h2>
            <p className="mt-4 max-w-sm text-body text-text-2">
              The short version. Everything else is one sign-in away.
            </p>
            <Link
              href="/login"
              className="group mt-6 inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-3 py-1.5 text-label text-text-2 transition-[background-color,color,transform] duration-[var(--duration-ui)] ease-[var(--ease-out)] hover:-translate-y-px hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              Try it yourself
              <ArrowUpRight className="size-3.5 transition-transform duration-[var(--duration-ui)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="overflow-hidden rounded-panel border border-line bg-surface">
            {FAQS.map((item, index) => {
              const isOpen = open === index;

              return (
                <div
                  key={item.question}
                  className="relative border-b border-line last:border-b-0"
                >
                  {isOpen ? (
                    <motion.span
                      layoutId="faq-active-bar"
                      transition={reduce ? { duration: 0 } : spring.ui}
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[linear-gradient(180deg,var(--ocean-500),var(--ocean-400))]"
                    />
                  ) : null}

                  <button
                    type="button"
                    id={`faq-trigger-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus",
                      isOpen ? "text-text" : "text-text-2 hover:text-text"
                    )}
                  >
                    <span className="text-label font-medium">
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={reduce ? { duration: 0 } : spring.ui}
                      className={cn(
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-[var(--duration-ui)]",
                        isOpen
                          ? "border-transparent bg-[color:var(--ocean-500)] text-white"
                          : "border-line text-text-3"
                      )}
                    >
                      <Plus className="size-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="panel"
                        id={`faq-panel-${index}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${index}`}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={tween.out}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 pr-14 text-body text-text-2">
                          {item.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
