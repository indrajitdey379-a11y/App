
const PREFIX = "chitrobari_guest_library_v1_";

export interface GuestMedia {
  id: string;
  title: string;
  poster?: string;
  type?: "movie" | "series";
  updatedAt: number;
  progress?: number;
}

function readList(key: string): GuestMedia[] {
  try {
    const value = localStorage.getItem(PREFIX + key);
    if (!value) return [];

    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveList(key: string, items: GuestMedia[]): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(items));
}

export function getWatchlist(): GuestMedia[] {
  return readList("watchlist");
}

export function addToWatchlist(item: GuestMedia): void {
  const items = getWatchlist();

  if (items.some((saved) => saved.id === item.id)) return;

  saveList("watchlist", [
    { ...item, updatedAt: Date.now() },
    ...items
  ]);
}

export function removeFromWatchlist(id: string): void {
  saveList(
    "watchlist",
    getWatchlist().filter((item) => item.id !== id)
  );
}

export function getWatchHistory(): GuestMedia[] {
  return readList("history");
}

export function addToWatchHistory(item: GuestMedia): void {
  const items = getWatchHistory().filter(
    (saved) => saved.id !== item.id
  );

  saveList("history", [
    { ...item, updatedAt: Date.now() },
    ...items
  ]);
}

export function getContinueWatching(): GuestMedia[] {
  return readList("continue");
}

export function updateContinueWatching(
  item: GuestMedia
): void {
  const items = getContinueWatching().filter(
    (saved) => saved.id !== item.id
  );

  saveList("continue", [
    { ...item, updatedAt: Date.now() },
    ...items
  ]);
}

export function removeContinueWatching(id: string): void {
  saveList(
    "continue",
    getContinueWatching().filter((item) => item.id !== id)
  );
}

export function clearGuestLibrary(): void {
  for (const key of ["watchlist", "history", "continue"]) {
    localStorage.removeItem(PREFIX + key);
  }
}
