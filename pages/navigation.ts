import { routePath } from '../lib/app-path';
export function usePathname(){return routePath(window.location.pathname)}
