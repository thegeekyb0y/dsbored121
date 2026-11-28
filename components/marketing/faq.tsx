import { ChevronDown } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";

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
  return (
    <section id="faq" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto grid w-full max-w-content gap-10 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-24">
        <Reveal>
          <div>
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              FAQ
            </p>
            <h2 className="mt-3 text-display-2 font-semibold text-text">
              Questions, answered
            </h2>
            <p className="mt-4 text-body text-text-2">
              Everything else is one sign-in away.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="divide-y divide-line rounded-panel border border-line bg-surface">
            {FAQS.map((item) => (
              <details key={item.question} className="group px-6 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-label font-medium text-text focus-visible:outline-none focus-visible:shadow-focus [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown className="size-4 shrink-0 text-text-3 transition-transform duration-[var(--duration-ui)] group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-body text-text-2">{item.answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
