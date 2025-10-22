'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/AuthContext';
import {
  calculateTier,
  LOYALTY_TIERS,
  getPointsToNextTier,
  getLoyaltyTransactions,
  pointsToEuro,
  MIN_POINTS_TO_REDEEM,
  type LoyaltyTierConfig,
} from '@/lib/services/loyalty.service';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { LoyaltyTier, LoyaltyTransaction } from '@/types';

interface LoyaltyData {
  points: number;
  totalEarned: number;
  tier: LoyaltyTier;
  tierConfig: LoyaltyTierConfig;
  nextTier: LoyaltyTier | null;
  pointsToNextTier: number;
  canRedeem: boolean;
  redeemValue: number;
}

export function useLoyalty() {
  const { user } = useAuth();
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyData | null>(null);
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadLoyaltyData = useCallback(async () => {
    if (!user) {
      setLoyaltyData(null);
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Charger les données utilisateur
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        throw new Error('User not found');
      }

      const userData = userSnap.data();
      const points = userData.loyaltyPoints || 0;
      const totalEarned = userData.totalPointsEarned || 0;
      const tier = calculateTier(totalEarned);
      const tierConfig = LOYALTY_TIERS[tier];
      const nextTierInfo = getPointsToNextTier(totalEarned);

      // Charger l'historique des transactions
      const transactionsData = await getLoyaltyTransactions(user.uid);
      setTransactions(transactionsData);

      setLoyaltyData({
        points,
        totalEarned,
        tier,
        tierConfig,
        nextTier: nextTierInfo.nextTier,
        pointsToNextTier: nextTierInfo.pointsNeeded,
        canRedeem: points >= MIN_POINTS_TO_REDEEM,
        redeemValue: pointsToEuro(points),
      });
    } catch (err) {
      setError(err as Error);
      console.error('Error loading loyalty data:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadLoyaltyData();
  }, [loadLoyaltyData]);

  return {
    loyaltyData,
    transactions,
    loading,
    error,
    refresh: loadLoyaltyData,
  };
}

/**
 * Hook pour obtenir uniquement les données de fidélité (sans transactions)
 */
export function useLoyaltyPoints() {
  const { user } = useAuth();
  const [points, setPoints] = useState(0);
  const [tier, setTier] = useState<LoyaltyTier>('nouveau');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPoints = async () => {
      if (!user) {
        setPoints(0);
        setTier('nouveau');
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          setPoints(userData.loyaltyPoints || 0);
          const totalEarned = userData.totalPointsEarned || 0;
          setTier(calculateTier(totalEarned));
        }
      } catch (error) {
        console.error('Error loading loyalty points:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPoints();
  }, [user]);

  return { points, tier, loading };
}
