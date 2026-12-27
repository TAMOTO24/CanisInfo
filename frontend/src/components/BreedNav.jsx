export default function BreedNav({ search, setSearch, listType, setListType }) {
  return (
    <div className="breed-toolbar">
      <label className="breed-search">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search breeds, origins, traits…"
          aria-label="Search breeds, origins, traits"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </label>
      <div className="view-switch" aria-label="Collection view">
        <button
          type="button"
          aria-label="Grid view"
          aria-pressed={listType === "grid"}
          onClick={() => setListType("grid")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="List view"
          aria-pressed={listType === "row"}
          onClick={() => setListType("row")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1" />
          </svg>
        </button>
      </div>
    </div>
  );
}
