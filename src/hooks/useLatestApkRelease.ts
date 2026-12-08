import { useCallback, useEffect, useState } from 'react';
import {
  AppReleaseRecord,
  fetchLatestApkRelease,
  isSupabaseConfigured,
} from '../lib/supabase';

export interface LatestApkState {
  release: AppReleaseRecord | null;
  hasActiveApk: boolean;
  loading: boolean;
  error: string | null;
  directApkUrl: string;
  configured: boolean;
  refresh: () => Promise<void>;
}

export function useLatestApkRelease(): LatestApkState {
  const configured = isSupabaseConfigured();
  const [release, setRelease] = useState<AppReleaseRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setRelease(null);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    try {
      const result = await fetchLatestApkRelease();
      setRelease(result.release);
      setError(result.error);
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

  const directApkUrl =
    release?.download_url && release.download_url.startsWith('http')
      ? release.download_url
      : '';
  const hasActiveApk = Boolean(release && directApkUrl);

  return {
    release,
    hasActiveApk,
    loading,
    error,
    directApkUrl,
    configured,
    refresh,
  };
}
