/** The Pages build may live under a repository path or at a custom domain root. */
export function appHref(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

export function routePath(pathname: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const path = base && (pathname === base || pathname.startsWith(`${base}/`))
    ? pathname.slice(base.length)
    : pathname;
  return path.replace(/\/$/, '') || '/';
}
