// Returns list of dot-paths for top-level fields (simple explorer).
export function extractPaths(obj: any, prefix = ''): string[] {
  if (obj == null) return [];
  const paths: string[] = [];

  function walk(o: any, p: string) {
    if (typeof o !== 'object' || o === null) {
      paths.push(p);
      return;
    }
    if (Array.isArray(o)) {
      if (o.length === 0) { paths.push(p); return; }
      walk(o[0], p + '[0]');
      return;
    }
    for (const key of Object.keys(o)) {
      walk(o[key], p ? p + '.' + key : key);
    }
  }
  walk(obj, prefix);
  return paths;
}
