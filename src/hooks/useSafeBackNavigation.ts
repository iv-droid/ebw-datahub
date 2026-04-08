import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const SOLUTIONS_FALLBACK_PATHS = new Set([
  '/creators',
  '/investors',
  '/governments',
  '/fortune-2000',
  '/philanthropists',
  '/community-builders',
  '/networks',
  '/enterprise',
]);

const DASHBOARD_FALLBACK_PATHS = new Set([
  '/wallet',
  '/profile',
  '/feedback-analyzer',
  '/growth-projections',
  '/privacy-settings',
  '/my-checklist',
  '/my-assessment',
]);

export function getDefaultBackFallback(pathname: string) {
  if (pathname.startsWith('/u/')) return '/network-live';
  if (pathname.startsWith('/c/')) return '/women-helping-women';
  if (pathname.startsWith('/admin')) return '/dashboard';
  if (pathname === '/builder' || pathname === '/build' || pathname.startsWith('/build/')) return '/dashboard';
  if (pathname === '/onetv-oneboard') return '/osn';
  if (pathname === '/journey') return '/a-bridge';
  if (SOLUTIONS_FALLBACK_PATHS.has(pathname)) return '/solutions';
  if (DASHBOARD_FALLBACK_PATHS.has(pathname)) return '/dashboard';
  return '/';
}

/**
 * Tracks how many in-app navigations have occurred.
 * This is the only reliable way to know if navigate(-1)
 * will stay inside the app vs. leaving or doing nothing.
 */
let appNavCount = 0;

export function useTrackAppNavigation() {
  const location = useLocation();
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return; // don't count the initial render
    }
    appNavCount++;
  }, [location.pathname]);
}

export function useSafeBackNavigation(fallbackPath?: string) {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (appNavCount > 0) {
      appNavCount--; // we're consuming one history entry
      navigate(-1);
    } else {
      navigate(fallbackPath ?? getDefaultBackFallback(location.pathname), { replace: true });
    }
  }, [fallbackPath, location.pathname, navigate]);
}
