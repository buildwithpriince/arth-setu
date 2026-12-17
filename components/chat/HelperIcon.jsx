// Our bridge inside a speech bubble, so the helper clearly belongs to ArthSetu.
// Hidden from screen readers, because the words beside it say the same.
export default function HelperIcon({ size = 28 }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d="M8 4H24A5 5 0 0 1 29 9V19A5 5 0 0 1 24 24H15L8 29V24A5 5 0 0 1 3 19V9A5 5 0 0 1 8 4Z" />
      <path d="M8 14Q16 6 24 14M7 16H25M11 16V20M16 10V20M21 16V20" />
    </svg>
  );
}
