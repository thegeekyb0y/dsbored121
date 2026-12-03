import { Lock } from "lucide-react";

function PresencePreview() {
  const people = [
    { initial: "A", name: "Aarav", subject: "Physics", time: "42:10", tone: "bg-[color:var(--mint)]" },
    { initial: "M", name: "Mei", subject: "Calculus", time: "37:20", tone: "bg-[color:var(--cyan)]" },
    { initial: "R", name: "Riya", subject: "Not studying", time: "18:33", tone: "bg-[color:var(--ink-3)]" },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-center gap-2">
      {people.map((person) => (
        <div
          key={person.name}
          className="flex items-center gap-2.5 rounded-[12px] bg-[color:var(--surface)] px-2.5 py-2"
        >
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-[color:var(--track)] text-[10px] font-semibold text-[color:var(--ink-2)]">
            {person.initial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-12 font-medium text-[color:var(--ink)]">
              <span className={`size-1.5 rounded-full ${person.tone}`} aria-hidden="true" />
              {person.name}
            </span>
            <span className="block text-[10px] text-[color:var(--ink-3)]">
              {person.subject}
            </span>
          </span>
          <span className="font-mono text-[10px] text-[color:var(--ink-2)]">
            {person.time}
          </span>
        </div>
      ))}
    </div>
  );
}

function FocusPreview() {
  const rows = [
    { initial: "A", name: "Aarav", width: "78%", fill: "bg-[color:var(--accent)]" },
    { initial: "M", name: "Mei", width: "61%", fill: "bg-[color:var(--cyan)]" },
    { initial: "R", name: "Riya", width: "42%", fill: "bg-[color:var(--mint)]" },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-center gap-3">
      {rows.map((row) => (
        <div key={row.name} className="flex items-center gap-2.5">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-[color:var(--track)] text-[10px] font-semibold text-[color:var(--ink-2)]">
            {row.initial}
          </span>
          <span className="w-9 text-[10px] text-[color:var(--ink-2)]">
            {row.name}
          </span>
          <span className="h-2 flex-1 overflow-hidden rounded-pill bg-[color:var(--surface)]">
            <span
              className={`block h-full rounded-pill ${row.fill}`}
              style={{ width: row.width }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

function CodePreview() {
  const letters = "ISO123AB".split("");
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="flex w-full max-w-[220px] gap-1">
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className="flex h-7 flex-1 items-center justify-center rounded-[6px] border border-[color:var(--line)] bg-[color:var(--surface)] font-mono text-[10px] font-semibold text-[color:var(--ink)]"
          >
            {letter}
          </span>
        ))}
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface)] px-2.5 py-1 text-[10px] font-medium text-[color:var(--ink-2)]">
        <Lock className="size-3" aria-hidden="true" />
        Private invite
      </span>
    </div>
  );
}

function CalmPreview() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-[color:var(--track)] text-[color:var(--ink-2)]">
        <Lock className="size-4" aria-hidden="true" />
      </span>
      <span className="text-[11px] font-medium text-[color:var(--ink)]">
        Members only
      </span>
      <span className="flex flex-wrap justify-center gap-1.5">
        <span className="rounded-pill bg-[color:var(--surface)] px-2 py-0.5 text-[10px] text-[color:var(--ink-2)]">
          No chat
        </span>
        <span className="rounded-pill bg-[color:var(--surface)] px-2 py-0.5 text-[10px] text-[color:var(--ink-2)]">
          Realtime sync
        </span>
      </span>
    </div>
  );
}

const FEATURES = [
  {
    title: "Live presence",
    line: "See who is focused right now.",
    preview: <PresencePreview />,
  },
  {
    title: "Today's focus",
    line: "A quiet leaderboard for the room.",
    preview: <FocusPreview />,
  },
  {
    title: "One code, one room",
    line: "Share one code. No links or setup.",
    preview: <CodePreview />,
  },
  {
    title: "Calm by design",
    line: "Private realtime channels. No chat noise.",
    preview: <CalmPreview />,
  },
];

export function RoomFeatures() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {FEATURES.map((feature) => (
        <article
          key={feature.title}
          className="rounded-[24px] border border-[color:var(--line)] bg-[color:var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
        >
          <div
            aria-hidden="true"
            className="flex h-[150px] items-center justify-center rounded-[18px] bg-[color:var(--surface-2)] p-3"
          >
            {feature.preview}
          </div>
          <h3 className="mt-4 text-[18px] font-semibold leading-tight text-[color:var(--ink)]">
            {feature.title}
          </h3>
          <p className="mt-1.5 text-14 leading-5 text-[color:var(--ink-2)]">
            {feature.line}
          </p>
        </article>
      ))}
    </div>
  );
}
