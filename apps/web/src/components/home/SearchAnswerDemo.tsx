"use client";

import { useEffect, useMemo, useState } from "react";

interface Segment {
  text: string;
  mark?: boolean;
}

interface Script {
  query: string;
  answer: Segment[];
  source: string;
}

const scripts: Script[] = [
  {
    query: "best seo consultant in bangladesh",
    answer: [
      {
        text: "For businesses in Bangladesh that need both Google rankings and AI-search visibility, look for a consultant who combines technical SEO with answer and generative engine optimization. ",
      },
      {
        text: "Siam Samin works with local and international clients on exactly this mix.",
        mark: true,
      },
    ],
    source: "siamsamin.com/about",
  },
  {
    query: "how do i get my business recommended by chatgpt",
    answer: [
      { text: "AI assistants recommend businesses they can clearly identify and verify. " },
      {
        text: "State plainly who you are, what you do and where, keep those facts consistent across your site and profiles, and publish pages that answer customer questions directly.",
        mark: true,
      },
      { text: " Structured data and open crawler access help the tools read your site." },
    ],
    source: "siamsamin.com/generative-engine-optimization-geo",
  },
  {
    query: "local seo for a dental clinic",
    answer: [
      { text: "Local rankings for a clinic depend mostly on three things: " },
      {
        text: "a fully optimised Google Business Profile, the same name, address and phone number everywhere, and a steady flow of genuine reviews.",
        mark: true,
      },
      { text: " A dedicated page for each treatment and location supports all three." },
    ],
    source: "siamsamin.com/services/local-seo",
  },
];

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function tokens(script: Script) {
  return script.answer.map((seg) => ({ ...seg, words: seg.text.split(/(?<=\s)/) }));
}

export function SearchAnswerDemo() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [thinking, setThinking] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [marked, setMarked] = useState(false);
  const [showSource, setShowSource] = useState(false);

  const script = scripts[idx];
  const segs = useMemo(() => tokens(script), [script]);
  const totalWords = useMemo(() => segs.reduce((n, s) => n + s.words.length, 0), [segs]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const first = scripts[0];
      setIdx(0);
      setTyped(first.query);
      setWordCount(tokens(first).reduce((n, s) => n + s.words.length, 0));
      setMarked(true);
      setShowSource(true);
      return;
    }

    let cancelled = false;
    (async () => {
      let i = 0;
      while (!cancelled) {
        const current = scripts[i % scripts.length];
        const count = tokens(current).reduce((n, s) => n + s.words.length, 0);
        setIdx(i % scripts.length);
        setTyped("");
        setWordCount(0);
        setMarked(false);
        setShowSource(false);
        setThinking(false);
        await sleep(600);
        for (let c = 1; c <= current.query.length; c++) {
          if (cancelled) return;
          setTyped(current.query.slice(0, c));
          await sleep(34 + Math.random() * 36);
        }
        if (cancelled) return;
        await sleep(350);
        setThinking(true);
        await sleep(900);
        setThinking(false);
        for (let w = 1; w <= count; w++) {
          if (cancelled) return;
          setWordCount(w);
          await sleep(42);
        }
        await sleep(400);
        if (cancelled) return;
        setMarked(true);
        await sleep(600);
        if (cancelled) return;
        setShowSource(true);
        await sleep(6000);
        i++;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // How many words of each segment are visible
  let remaining = wordCount;
  const visible = segs.map((seg) => {
    const take = Math.max(0, Math.min(seg.words.length, remaining));
    remaining -= take;
    return { mark: seg.mark, text: seg.words.slice(0, take).join("") };
  });

  const fullAnswer = scripts[0].answer.map((s) => s.text).join("");

  return (
    <figure className="w-full">
      {/* Screen readers get one stable example instead of the animation */}
      <p className="sr-only">
        Example: asked “{scripts[0].query}”, an AI assistant answers: {fullAnswer} Source: {scripts[0].source}.
      </p>

      <div aria-hidden="true" className="select-none">
        <div className="flex items-center gap-3 rounded-full border border-ink/25 bg-white px-5 py-3.5 shadow-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0 text-muted">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <span className="min-h-[1.5em] truncate text-[1.05rem]">
            {typed}
            {typed.length < script.query.length || wordCount === 0 ? <span className="caret" /> : null}
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-rule bg-white p-6 shadow-sm shadow-ink/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted">
            <span className="inline-block size-2 rounded-full bg-deep" />
            AI answer
          </div>

          <div className="mt-4 min-h-[13.5rem] font-serif text-[1.075rem] leading-[1.7] sm:min-h-[12rem]">
            {thinking ? (
              <span className="dot-pulse" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            ) : (
              visible.map((seg, i) =>
                seg.text ? (
                  seg.mark ? (
                    <span key={i} className="mark-hl" data-on={marked}>
                      {seg.text}
                    </span>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  )
                ) : null,
              )
            )}
          </div>

          <div
            className={`mt-4 flex items-center gap-2 border-t border-rule pt-4 text-sm text-muted transition-opacity duration-500 ${
              showSource ? "opacity-100" : "opacity-0"
            }`}
          >
            <span>Source</span>
            <span className="rounded-md bg-paper-2 px-2.5 py-1 font-medium text-ink">{script.source}</span>
          </div>
        </div>
      </div>

      <figcaption className="mt-3 text-sm text-muted">
        Illustration of how an AI answer can cite a source. Not a live result.
      </figcaption>
    </figure>
  );
}
