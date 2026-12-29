"use client";

import CartoonBackdrop from "./CartoonBackdrop";
import Breadcrumbs from "./Breadcrumbs";
import Link from "next/link";

export default function GuidePageShell({ eyebrow, title, description, icon, children }) {
  return (
    <div className="guide-page">
      <div className="guide-container">
        <Breadcrumbs />
        <section className="guide-hero">
          <CartoonBackdrop className="guide-backdrop" />
          <div className="guide-hero-copy">
            <span className="breeds-eyebrow">✦ {eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <div className="guide-hero-icon" aria-hidden="true">{icon}</div>
        </section>
        {children}
        <Link className="photo-credits-link" href="/photo-credits">Photo credits</Link>
      </div>
    </div>
  );
}

export function LibraryNotice({ status, retry }) {
  if (status === "ready") return null;
  return (
    <div className="guide-notice" role={status === "error" ? "alert" : "status"}>
      {status === "loading" ? "🐾 Loading breeds…" : <>
        <p>Couldn’t load the breed collection.</p>
        <button type="button" onClick={retry}>Try again</button>
      </>}
    </div>
  );
}
