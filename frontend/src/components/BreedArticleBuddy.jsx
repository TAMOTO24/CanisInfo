"use client";

import { useEffect, useState } from "react";

export default function BreedArticleBuddy({ name }) {
  const [article, setArticle] = useState(null);
  const [open, setOpen] = useState(false);
  const [letters, setLetters] = useState(0);
  const message = "Know some more information about dog u choose!!";

  useEffect(() => {
    if (!open) {
      setLetters(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLetters(message.length);
      return;
    }
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setLetters(count);
      if (count >= message.length) window.clearInterval(timer);
    }, 35);
    return () => window.clearInterval(timer);
  }, [open]);
  const fallback = `https://en.wikipedia.org/wiki/${encodeURIComponent((name || "").trim().replace(/\s+/g, "_"))}`;

  useEffect(() => {
    if (!name) return;
    const controller = new AbortController();
    const params = new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: `${name} dog breed`,
      srlimit: "5",
      format: "json",
      origin: "*",
    });
    fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const results = data?.query?.search || [];
        const match = results.find(
          (result) => !result.title.toLowerCase().includes("disambiguation"),
        );
        if (match)
          setArticle(
            `https://en.wikipedia.org/wiki/${encodeURIComponent(match.title.replace(/\s+/g, "_"))}`,
          );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [name]);

  if (!name) return null;

  return (
    <aside
      className="article-buddy"
      aria-label="More about this breed"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        className="buddy-character"
        type="button"
        aria-label="Show article link"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="buddy-exclamation">!</span>
        <svg className="buddy-dog" viewBox="0 0 150 140" fill="none">
          <path
            d="M36 42C19 33 8 46 10 67c2 17 9 31 24 32l19-33z"
            fill="#a76a42"
            stroke="#65432e"
            strokeWidth="3"
          />
          <path
            d="M112 42c17-9 30 4 28 25-2 17-10 31-25 32L97 66z"
            fill="#a76a42"
            stroke="#65432e"
            strokeWidth="3"
          />
          <path
            d="M31 70c0-29 17-49 44-49s45 20 45 49v17c0 27-21 43-45 43S31 114 31 87z"
            fill="#e6ae72"
            stroke="#65432e"
            strokeWidth="3"
          />
          <path
            d="M75 24c-10 12-12 26-11 43-15 8-23 19-22 32 2 17 16 29 33 29s32-12 34-29c1-13-7-24-23-32 1-17-1-31-11-43z"
            fill="#fff0d5"
          />
          <ellipse cx="51" cy="67" rx="5" ry="7" fill="#453126" />
          <ellipse cx="99" cy="67" rx="5" ry="7" fill="#453126" />
          <circle cx="49.5" cy="65" r="1.6" fill="white" />
          <circle cx="97.5" cy="65" r="1.6" fill="white" />
          <path
            d="M64 85c0-6 22-6 22 0 0 5-7 10-11 10s-11-5-11-10z"
            fill="#453126"
          />
          <path
            d="M75 95v7m0 0c-5 7-13 7-18 1m18-1c5 7 13 7 18 1"
            stroke="#65432e"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M67 108c2 12 14 12 16 0"
            fill="#db8476"
            stroke="#65432e"
            strokeWidth="2"
          />
          <ellipse cx="42" cy="87" rx="6" ry="3" fill="#d9876d" opacity=".7" />
          <ellipse cx="108" cy="87" rx="6" ry="3" fill="#d9876d" opacity=".7" />
        </svg>
      </button>
      {open && (
        <div className="buddy-popover">
          <a
            className="buddy-bubble"
            href={article || fallback}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read about ${name} on Wikipedia (opens in a new tab)`}
          >
            <span className="buddy-typed" aria-hidden="true">
              {message.slice(0, letters)}
              <i className={letters < message.length ? "typing" : ""} />
            </span>
            <span className="buddy-read">Read about {name} ↗</span>
          </a>
        </div>
      )}
    </aside>
  );
}
