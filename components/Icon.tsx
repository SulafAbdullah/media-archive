/** Material Symbols icon. `name` is the ligature, e.g. "menu_book". */
export function Icon({ name, filled, className = "" }: { name: string; filled?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`material-symbols-rounded ${filled ? "filled" : ""} ${className}`}>
      {name}
    </span>
  );
}
