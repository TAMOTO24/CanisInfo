// A small, generic UI icon used only when a breed image is unavailable.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
<path fill="#573c2c" d="M7 5h5v2h8V5h5v3h3v4h2v8h-3v3h-4v4h-4v2h-6v-2H9v-4H5v-3H2v-8h2V8h3z"/>
<path fill="#91603c" d="M7 8h4v3H9v7H6v2H4v-7h2v-3h1zm14 0h4v3h2v3h1v6h-3v-2h-2v-7h-2z"/>
<path fill="#e5a95e" d="M11 9h10v2h3v4h2v5h-3v3h-3v3h-8v-3H9v-3H6v-5h2v-4h3z"/>
<path fill="#f8d59a" d="M11 19h3v-2h4v2h3v4h-3v2h-4v-2h-3z"/>
<path fill="#573c2c" d="M10 14h3v3h-3zm9 0h3v3h-3zm-5 4h4v3h-1v1h-2v-1h-1z"/>
<path fill="#fff0cf" d="M10 14h1v1h-1zm9 0h1v1h-1z"/>
</svg>`;

export const placeholderPin = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon)}`;
