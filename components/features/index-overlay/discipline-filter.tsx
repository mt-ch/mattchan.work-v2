/**
 * The expanded Identity card's disciplines, each a toggle that narrows the
 * Project list to that discipline. The active one is marked and pressed.
 *
 * @param props.disciplines - Every discipline, in display order.
 * @param props.active - The chosen discipline, or null when none is.
 * @param props.onChange - Called with the new choice, null to clear it.
 * @returns The disciplines list, or nothing when there are none.
 */
export function DisciplineFilter({
  disciplines,
  active,
  onChange,
}: {
  disciplines: string[];
  active: string | null;
  onChange: (discipline: string | null) => void;
}) {
  if (disciplines.length === 0) return null;

  return (
    <ul aria-label="Disciplines" className="flex flex-wrap gap-xs p-xs">
      {disciplines.map((discipline) => {
        const pressed = discipline === active;

        return (
          <li key={discipline}>
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onChange(pressed ? null : discipline)}
              className={`type-mono-caption hover:text-surface focus-visible:text-surface ${
                pressed ? "text-surface underline" : "text-muted"
              }`}
            >
              {discipline}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
