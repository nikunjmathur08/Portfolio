// Zero-dependency inline SVG icon registry replacing runtime @iconify/react API fetches.
const ICONS = {
  "simple-icons:apple": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
      />
    ),
  },
  "ph:map-pin": {
    viewBox: "0 0 24 24",
    body: (
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
        <path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </g>
    ),
  },
  "ph:arrow-right": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M5 12h14m-6-6 6 6-6 6"
      />
    ),
  },
  "ph:arrow-left": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M19 12H5m6-6-6 6 6 6"
      />
    ),
  },
  "ph:arrow-square-out": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M14 5h5v5m0-5-8 8m-2-6H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-3"
      />
    ),
  },
  "ph:caret-left": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="m15 18-6-6 6-6"
      />
    ),
  },
  "ph:caret-right": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="m9 18 6-6-6-6"
      />
    ),
  },
  "ph:x": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        d="M18 6 6 18M6 6l12 12"
      />
    ),
  },
  "ph:hand-pointing": {
    viewBox: "0 0 24 24",
    body: (
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
        <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1.2a5.5 5.5 0 0 1-4.3-2.1l-2.8-3.5a1.5 1.5 0 0 1 2.2-2L9 14.5" />
      </g>
    ),
  },
  "pajamas:github": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    ),
  },
  "pajamas:linkedin": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
      />
    ),
  },
  "pajamas:twitter": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
      />
    ),
  },
  "mdi:lightbulb-outline": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2m2.85 11.1-.85.6V16h-4v-2.3l-.85-.6A5 5 0 1 1 17 9a4.97 4.97 0 0 1-2.15 4.1M9 21a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1H9v1Z"
      />
    ),
  },
  "mdi:magnify-plus": {
    viewBox: "0 0 24 24",
    body: (
      <path
        fill="currentColor"
        d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5m-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14m.5-7H9v2H7v1h2v2h1v-2h2V9h-2V7Z"
      />
    ),
  },
};

// Share identical glyphs across alias names
ICONS["ph:github-logo"] = ICONS["pajamas:github"];
ICONS["mdi:github"] = ICONS["pajamas:github"];
ICONS["mdi:close"] = ICONS["ph:x"];
ICONS["mdi:arrow-left"] = ICONS["ph:arrow-left"];
ICONS["mdi:open-in-new"] = ICONS["ph:arrow-square-out"];

export default function Icon({ icon, width, height, color, className = "", ...props }) {
  const def = ICONS[icon];
  if (!def) return null;
  const size = width || height ? { width: width ?? height, height: height ?? width } : { width: "1em", height: "1em" };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={def.viewBox}
      width={size.width}
      height={size.height}
      style={color ? { color } : undefined}
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {def.body}
    </svg>
  );
}
