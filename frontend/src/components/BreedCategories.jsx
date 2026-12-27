export default function BreedCategories({
  categories,
  dogCategory,
  setDogCategory,
}) {
  return (
    <aside className="breed-categories">
      <h2>
        <span aria-hidden="true">🐾</span> Categories
      </h2>
      <div className="category-options">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={dogCategory === item}
            onClick={() => setDogCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </aside>
  );
}
