import { useSearchParams } from 'react-router-dom';

/**
 * Returns true when ?embed=true is in the URL.
 * Pages should hide nav/footer/sidebar when embedded.
 */
export function useEmbedMode(): boolean {
  const [searchParams] = useSearchParams();
  return searchParams.get('embed') === 'true';
}
