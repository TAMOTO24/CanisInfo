import { placeholderPin } from "./placeholderPin";

export default function DogPlaceholder({ label = "Photo unavailable" }) {
  return <div className="breed-image-placeholder" role="img" aria-label={label}>
    <img src={placeholderPin} alt="" width="72" height="72" />
    <small>{label}</small>
  </div>;
}
