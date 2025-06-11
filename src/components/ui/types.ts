/** For "range" mode, we store { from?: Date; to?: Date } in `selected`. */
export type SelectionValue =
  | Date
  | { from?: Date; to?: Date }
  | undefined

export interface CalendarProps {
  /** "single" for single-date selection, "range" for date-range. */
  mode?: "single" | "range"
  /** The currently selected value. If single, it's a `Date`; if range, it's an object { from?: Date; to?: Date }. */
  selected?: SelectionValue
  /** Called when the user picks a date (single) or date range (range). */
  onSelect?: (value: SelectionValue) => void

  /** If not empty, only these dates are enabled. Others are disabled. */
  availableDates?: Date[]
  /** These dates are always blocked (disabled). */
  blockedDates?: Date[]

  /** Optional: add custom CSS classes. */
  className?: string
  /** Optional: if you want a default initial month to display. */
  initialMonth?: Date
  /** Optional: if you want to highlight a specific date selected by the user. */
  selectedDate?: Date
} 