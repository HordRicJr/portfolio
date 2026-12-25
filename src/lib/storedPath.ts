/** "/api/files?path=certs%2Fa.jpg" hides its extension in the query string. */
export function storedPath(url: string): string {
  const query = url.split("?")[1];
  return (query && new URLSearchParams(query).get("path")) || url;
}
