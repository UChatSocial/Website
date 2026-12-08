import { useCallback, useEffect, useState } from 'react';
import {
  AppReleaseRecord,
  fetchLatestApkRelease,
  getPermanentLatestApkUrl,
  isSupabaseConfigured,
} from '../lib/supabase';

export interface LatestApkState {
  release: AppReleaseRecord | null;
  loading: boolean;
  directApkUrl: string;
  configured: boolean;
  refresh: () => Promise<void>;
}

export function useLatestApkRelease(): LatestApkState {
  const [release, setRelease] = useState<AppReleaseRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured());

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const latest = await fetchLatestApkRelease();
      setRelease(latest);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    const handleReleaseUpdated = () => {
      void refresh();
    };
    window.addEventListener('uchat-apk-release-updated', handleReleaseUpdated);
    return () => {
      window.removeEventListener(
        'uchat-apk-release-updated',
        handleReleaseUpdated
      );
    };
  }, [refresh]);

  const directApkUrl = release?.download_url || getPermanentLatestApkUrl();

  return {
    release,
    loading,
    directApkUrl,
    configured: isSupabaseConfigured(),
    refresh,
  };
}
