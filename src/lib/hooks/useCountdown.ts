'use client';

import { useState, useEffect } from 'react';

interface CountdownResult {
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  timeLeft: number; // milliseconds
}

/**
 * Hook pour créer un compte à rebours jusqu'à une date cible
 * @param targetDate - La date/timestamp cible
 * @returns Objet contenant les heures, minutes, secondes restantes et si le compte à rebours est expiré
 */
export function useCountdown(targetDate: Date | null): CountdownResult {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(0);
      return;
    }

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft(0);
        return;
      }

      setTimeLeft(difference);
    };

    // Calcul initial
    calculateTimeLeft();

    // Mise à jour chaque seconde
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const hours = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  return {
    hours,
    minutes,
    seconds,
    isExpired: timeLeft <= 0,
    timeLeft,
  };
}
