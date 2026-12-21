export type LocalEvent =
  | 'food_search'
  | 'contact_open'
  | 'directions_open'
  | 'recipe_open'
  | 'recipe_save'
  | 'food_outcome_yes'
  | 'food_outcome_no'
  | 'meal_outcome_yes'
  | 'meal_outcome_no';

// Session totals only. No search text, resource IDs, location, timestamps,
// ingredient choices, personal details, or network requests.
export function countLocalEvent(event: LocalEvent): boolean {
  try {
    const key = 'freshroute-event-' + event;
    const count = Number(sessionStorage.getItem(key) || 0);
    sessionStorage.setItem(
      key,
      String(Number.isSafeInteger(count) && count >= 0 ? count + 1 : 1),
    );
    return true;
  } catch {
    return false;
  }
}
