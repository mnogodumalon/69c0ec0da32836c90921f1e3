import { useState, useEffect, useMemo, useCallback } from 'react';
import type { HalloWelt, Adressdaten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [halloWelt, setHalloWelt] = useState<HalloWelt[]>([]);
  const [adressdaten, setAdressdaten] = useState<Adressdaten[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [halloWeltData, adressdatenData] = await Promise.all([
        LivingAppsService.getHalloWelt(),
        LivingAppsService.getAdressdaten(),
      ]);
      setHalloWelt(halloWeltData);
      setAdressdaten(adressdatenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [halloWeltData, adressdatenData] = await Promise.all([
          LivingAppsService.getHalloWelt(),
          LivingAppsService.getAdressdaten(),
        ]);
        setHalloWelt(halloWeltData);
        setAdressdaten(adressdatenData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  return { halloWelt, setHalloWelt, adressdaten, setAdressdaten, loading, error, fetchAll };
}