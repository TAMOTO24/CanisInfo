"use client";

import HomeDogs from "@/components/HomeDogs";

export default function Home() {
  return (
    <div className="home-page">
      <HomeDogs />
      <div className="home-content">
        <div className="home-intro left-slide">
          <h1>Explore Dog Breeds</h1>
          <p>Search and list over a hundred dog breeds with ease.</p>
          <form className="home-search" action="/breeds" method="get">
            <input name="search" placeholder="Search dog breeds…" aria-label="Search dog breeds" />
            <button type="submit">Search</button>
          </form>
        </div>
        <img src="/IMG/feeb756c-a9ac-4e09-98f4-f3fe60af24cf.png"
          className="home-illustration animate-bounceScale" alt="CanisInfo dog illustration" />
      </div>
    </div>
  );
}
