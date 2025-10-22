'use client';

import { useState, useEffect } from 'react';
import { getActiveBundles, getFeaturedBundles, type Bundle } from '@/lib/services/bundles.service';

export function useBundles() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchBundles = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getActiveBundles();
        setBundles(data);
      } catch (err) {
        setError(err as Error);
        console.error('Error fetching bundles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBundles();
  }, []);

  return { bundles, loading, error };
}

export function useFeaturedBundles() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchBundles = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getFeaturedBundles();
        setBundles(data);
      } catch (err) {
        setError(err as Error);
        console.error('Error fetching featured bundles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBundles();
  }, []);

  return { bundles, loading, error };
}
