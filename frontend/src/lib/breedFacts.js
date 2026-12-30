function rangeLabel(ranges, unit) {
  const values = ranges.filter(Boolean).flatMap((range) => [range.min, range.max])
    .filter((value) => typeof value === "number" && Number.isFinite(value));
  if (!values.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return `${min === max ? min : `${min}–${max}`} ${unit}`;
}

export function breedFacts(breed) {
  const coat = [breed.coat?.length, breed.coat?.type].filter(Boolean).join(", ");
  return [
    ["Category", breed.category], ["Origin", breed.origin],
    ["Life span", breed.life_span], ["Temperament", breed.temperament],
    ["Height", rangeLabel([breed.height_cm?.male, breed.height_cm?.female], "cm")],
    ["Weight", rangeLabel([breed.weight_kg?.male, breed.weight_kg?.female], "kg")],
    ["Coat", coat], ["Also known as", breed.aliases?.join(", ")],
    ["Recognized by", breed.recognized_by?.join(", ")],
  ].filter(([, value]) => Boolean(value));
}
