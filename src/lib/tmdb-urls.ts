const IMAGE_BASE = "https://image.tmdb.org/t/p";

export function posterUrl(path: string | null, size: "w185" | "w342" | "w500" = "w342") {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export function backdropUrl(path: string | null) {
  return path ? `${IMAGE_BASE}/w1280${path}` : null;
}

export function yearOf(date: string | null | undefined) {
  return date ? date.slice(0, 4) : null;
}
