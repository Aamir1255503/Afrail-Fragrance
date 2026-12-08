import { useCallback, useEffect, useState } from 'react';
import {
  CUSTOMER_REVIEWS_DATA,
  PERFUMES_DATA,
  SCENT_WORLDS_DATA,
} from '../data/storeData';
import {
  fetchCustomerReviews,
  fetchPerfumes,
  fetchScentWorlds,
} from '../services/api';
import { CustomerReview, Perfume, ScentWorld } from '../types/store';

interface UseStoreDataResult {
  perfumes: Perfume[];
  scentWorlds: ScentWorld[];
  reviews: CustomerReview[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addReview: (review: CustomerReview) => void;
}

/**
 * Fetches live store data (perfumes, categories, reviews) from `src/services/api.ts`
 * on mount and keeps UI synchronized with API responses.
 */
export function useStoreData(): UseStoreDataResult {
  const [perfumes, setPerfumes] = useState<Perfume[]>(PERFUMES_DATA);
  const [scentWorlds, setScentWorlds] = useState<ScentWorld[]>(SCENT_WORLDS_DATA);
  const [reviews, setReviews] = useState<CustomerReview[]>(CUSTOMER_REVIEWS_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [perfumesRes, worldsRes, reviewsRes] = await Promise.all([
        fetchPerfumes(),
        fetchScentWorlds(),
        fetchCustomerReviews(),
      ]);
      setPerfumes(perfumesRes);
      setScentWorlds(worldsRes);
      setReviews(reviewsRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load storefront catalog. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const addReview = useCallback((review: CustomerReview) => {
    setReviews((prev) => [review, ...prev]);
  }, []);

  return {
    perfumes,
    scentWorlds,
    reviews,
    isLoading,
    error,
    refetch: loadAll,
    addReview,
  };
}
