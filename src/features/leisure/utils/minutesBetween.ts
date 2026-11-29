/** Minutes from `start` to `end` ("HH:mm"), or null unless both are set and end is later. */
export function minutesBetween(start?: string, end?: string): number | null {
  if (!start || !end) return null;
  const [startHours, startMinutes] = start.split(':').map(Number);
  const [endHours, endMinutes] = end.split(':').map(Number);
  if ([startHours, startMinutes, endHours, endMinutes].some((part) => Number.isNaN(part))) {
    return null;
  }
  const minutes = endHours! * 60 + endMinutes! - (startHours! * 60 + startMinutes!);
  return minutes > 0 ? minutes : null;
}
