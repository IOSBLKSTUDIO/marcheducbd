'use client';

import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Text,
  Box,
  Group,
  Badge,
  Title,
  Paper,
  Alert,
  Collapse,
  Button,
  Select,
  Divider,
} from '@mantine/core';
import {
  IconGift,
  IconSparkles,
  IconCopy,
  IconCheck,
  IconLock,
  IconLogin,
  IconClock,
  IconSettings,
  IconRefresh,
  IconTarget,
} from '@tabler/icons-react';
import { Wheel } from 'react-custom-roulette';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { notifications } from '@mantine/notifications';
import { LoadingButton } from '@/components/LoadingButton';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useCountdown } from '@/lib/hooks/useCountdown';
import { createWheelCoupon } from '@/lib/services/coupons.service';

interface Prize {
  option: string;
  style: {
    backgroundColor: string;
    textColor: string;
  };
  value?: string;
  probability?: number;
}

const prizes: Prize[] = [
  {
    option: 'Essayez encore',
    style: { backgroundColor: '#868e96', textColor: '#fff' },
    value: '', // Pas de coupon pour les échecs
    probability: 0.98, // 98% - Presque impossible de gagner
  },
  {
    option: '5% OFF',
    style: { backgroundColor: '#20c997', textColor: '#fff' }, // Turquoise éclatant
    value: '', // Code généré automatiquement par createWheelCoupon()
    probability: 0.005, // 0.5%
  },
  {
    option: '10% OFF',
    style: { backgroundColor: '#339af0', textColor: '#fff' }, // Bleu vif
    value: '', // Code généré automatiquement par createWheelCoupon()
    probability: 0.003, // 0.3%
  },
  {
    option: 'Essayez encore',
    style: { backgroundColor: '#868e96', textColor: '#fff' },
    value: '', // Pas de coupon pour les échecs
    probability: 0, // Juste pour l'affichage visuel
  },
  {
    option: '15% OFF',
    style: { backgroundColor: '#ff6b6b', textColor: '#fff' }, // Rouge corail
    value: '', // Code généré automatiquement par createWheelCoupon()
    probability: 0.002, // 0.2%
  },
  {
    option: 'Livraison gratuite',
    style: { backgroundColor: '#ffd43b', textColor: '#000' }, // Doré brillant
    value: '', // Code généré automatiquement par createWheelCoupon()
    probability: 0.01, // 1%
  },
];

interface WheelOfFortuneProps {
  opened: boolean;
  onClose: () => void;
}

export function WheelOfFortune({ opened, onClose }: WheelOfFortuneProps) {
  const { user, isAdmin } = useAuth();
  const router = useRouter();
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [wonPrize, setWonPrize] = useState<Prize | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [hasSpunToday, setHasSpunToday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [loading, setLoading] = useState(true);
  const [nextSpinDate, setNextSpinDate] = useState<Date | null>(null);

  // Admin controls
  const [forcedPrizeIndex, setForcedPrizeIndex] = useState<number | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Compte à rebours jusqu'au prochain spin
  const countdown = useCountdown(nextSpinDate);

  // DEBUG: Logs pour comprendre l'état
  useEffect(() => {
    console.log('🔍 WheelOfFortune State:', {
      hasSpunToday,
      mustSpin,
      nextSpinDate,
      wonPrize,
      countdown,
    });
  }, [hasSpunToday, mustSpin, nextSpinDate, wonPrize, countdown]);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if user has already spun in the last 24h
  useEffect(() => {
    const checkSpinStatus = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const spinDoc = await getDoc(doc(db, 'wheel_spins', user.uid));

        if (spinDoc.exists()) {
          const lastSpinDate = spinDoc.data().lastSpinDate?.toDate();

          if (lastSpinDate) {
            const now = new Date();
            const hoursSinceLastSpin = (now.getTime() - lastSpinDate.getTime()) / (1000 * 60 * 60);

            // Si moins de 24h se sont écoulées
            if (hoursSinceLastSpin < 24) {
              setHasSpunToday(true);

              // Calculer la date du prochain spin (24h après le dernier spin)
              const nextSpin = new Date(lastSpinDate.getTime() + 24 * 60 * 60 * 1000);
              setNextSpinDate(nextSpin);

              // Récupérer le dernier prix et son code coupon
              const lastPrize = spinDoc.data().lastPrize || 'Déjà joué';
              const lastCode = spinDoc.data().lastCode || '';

              setWonPrize({
                option: lastPrize,
                style: { backgroundColor: '#868e96', textColor: '#fff' },
                value: lastCode, // Code du coupon généré automatiquement
              });

              console.log(`📦 Dernier prix récupéré: ${lastPrize} - Code: ${lastCode || 'Aucun'}`);
            } else {
              // Plus de 24h, peut rejouer
              setHasSpunToday(false);
              setNextSpinDate(null);
            }
          }
        }
      } catch (error) {
        console.error('Error checking spin status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSpinStatus();
  }, [user]);

  // Réinitialiser quand le compte à rebours expire
  useEffect(() => {
    if (countdown.isExpired && hasSpunToday) {
      setHasSpunToday(false);
      setNextSpinDate(null);
      setWonPrize(null);
    }
  }, [countdown.isExpired, hasSpunToday]);

  const selectPrize = () => {
    // Si admin a forcé un prix, l'utiliser
    if (isAdmin && forcedPrizeIndex !== null) {
      console.log(`🎯 ADMIN: Prix forcé - Index ${forcedPrizeIndex} (${prizes[forcedPrizeIndex].option})`);
      const index = forcedPrizeIndex;
      setForcedPrizeIndex(null); // Reset après utilisation
      return index;
    }

    // Sélection normale avec probabilités
    const random = Math.random();
    let cumulative = 0;

    for (let i = 0; i < prizes.length; i++) {
      cumulative += prizes[i].probability || 0;
      if (random <= cumulative) {
        return i;
      }
    }

    return 0;
  };

  // Admin: Reset le timer 24h pour retester
  const handleAdminReset = async () => {
    if (!user || !isAdmin) return;

    try {
      await setDoc(doc(db, 'wheel_spins', user.uid), {
        userId: user.uid,
        lastSpinDate: serverTimestamp(),
        lastPrize: '',
        lastCode: '',
      });

      // Reset les états locaux
      setHasSpunToday(false);
      setNextSpinDate(null);
      setWonPrize(null);

      notifications.show({
        title: '✅ Admin: Timer reset',
        message: 'Vous pouvez retourner la roue immédiatement',
        color: 'blue',
      });

      console.log('🔧 ADMIN: Timer 24h réinitialisé');
    } catch (error) {
      console.error('Error resetting timer:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de reset le timer',
        color: 'red',
      });
    }
  };

  const handleSpinClick = async () => {
    if (!user) {
      notifications.show({
        title: 'Connexion requise',
        message: 'Vous devez être connecté pour jouer',
        color: 'orange',
        icon: <IconLock size={20} />,
      });
      return;
    }

    // Vérification double sécurité : vérifier Firebase avant de permettre le spin
    if (hasSpunToday) {
      notifications.show({
        title: 'Déjà joué',
        message: 'Vous avez déjà tourné la roue aujourd\'hui. Revenez dans 24h !',
        color: 'orange',
        icon: <IconClock size={20} />,
      });
      return;
    }

    // Vérification Firebase en temps réel avant de spinner
    try {
      const spinDoc = await getDoc(doc(db, 'wheel_spins', user.uid));
      if (spinDoc.exists()) {
        const lastSpinDate = spinDoc.data().lastSpinDate?.toDate();
        if (lastSpinDate) {
          const hoursSinceLastSpin = (new Date().getTime() - lastSpinDate.getTime()) / (1000 * 60 * 60);
          if (hoursSinceLastSpin < 24) {
            setHasSpunToday(true);
            const nextSpin = new Date(lastSpinDate.getTime() + 24 * 60 * 60 * 1000);
            setNextSpinDate(nextSpin);
            notifications.show({
              title: 'Déjà joué',
              message: 'Vous avez déjà tourné la roue. Revenez dans 24h !',
              color: 'orange',
              icon: <IconClock size={20} />,
            });
            return;
          }
        }
      }
    } catch (error) {
      console.error('Error checking spin status:', error);
    }

    if (!mustSpin && !hasSpunToday) {
      const newPrizeNumber = selectPrize();
      const prize = prizes[newPrizeNumber];

      setPrizeNumber(newPrizeNumber);
      setHasSpunToday(true);

      // Calculer la date du prochain spin (maintenant + 24h)
      const now = new Date();
      const nextSpin = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      setNextSpinDate(nextSpin);

      // IMPORTANT: Enregistrer IMMÉDIATEMENT dans Firebase AVANT l'animation
      // pour éviter la triche si l'utilisateur ferme pendant l'animation
      if (user) {
        try {
          let couponCode = '';

          // Si l'utilisateur a gagné un vrai prix (pas "Essayez encore")
          if (prize.option !== 'Essayez encore') {
            try {
              // Créer automatiquement le coupon dans Firebase
              // Expire dans 1 jour (24h) pour correspondre au timer de la roue
              couponCode = await createWheelCoupon(user.uid, prize.option, 1);
              console.log(`🎉 Coupon créé: ${couponCode} (expire dans 24h)`);
            } catch (couponError) {
              console.error('Erreur lors de la création du coupon:', couponError);
              // Continuer même si la création du coupon échoue
            }
          }

          // Mettre à jour wonPrize avec le code généré
          setWonPrize({
            option: prize.option,
            style: prize.style,
            value: couponCode, // Code du coupon généré (vide si "Essayez encore")
          });

          // Enregistrer le résultat du spin
          await setDoc(doc(db, 'wheel_spins', user.uid), {
            userId: user.uid,
            lastSpinDate: serverTimestamp(), // Utilise le temps du serveur (anti-triche)
            lastPrize: prize.option,
            lastCode: couponCode || '', // Code du coupon généré (vide si "Essayez encore")
          });
        } catch (error) {
          console.error('Error saving spin:', error);
        }
      }

      // Démarrer l'animation APRÈS avoir enregistré
      setMustSpin(true);
    }
  };

  const handleStopSpinning = () => {
    setMustSpin(false);
    const prize = prizes[prizeNumber];

    // Affichage visuel uniquement (déjà enregistré dans Firebase)
    if (prize.value) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);

      notifications.show({
        title: '🎉 Félicitations !',
        message: `Vous avez gagné : ${prize.option}`,
        color: 'green',
        autoClose: 5000,
      });
    }
  };

  const copyCode = () => {
    if (wonPrize?.value) {
      navigator.clipboard.writeText(wonPrize.value);
      setCopied(true);
      notifications.show({
        title: '✓ Code copié',
        message: 'Le code promo a été copié dans le presse-papier',
        color: 'green',
        autoClose: 3000,
      });
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleClose = () => {
    setPrizeNumber(0);
    setMustSpin(false);
    setShowConfetti(false);
    setCopied(false);
    // Don't reset wonPrize and hasSpunToday to keep the state
    onClose();
  };

  if (!mounted) {
    return null;
  }

  return (
    <>
      {showConfetti && windowSize.width > 0 && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.3}
        />
      )}

      <Modal
        opened={opened}
        onClose={handleClose}
        closeOnClickOutside={!mustSpin}
        closeOnEscape={!mustSpin}
        withCloseButton={!mustSpin}
        title={
          <Group gap="xs">
            <IconGift size={24} color="#26b872" />
            <Text fw={700} size="lg">
              Roue de la Chance
            </Text>
          </Group>
        }
        size="lg"
        centered
        styles={{
          content: {
            background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)',
          },
        }}
      >
        <Stack align="center" gap="xl">
          {/* User not logged in */}
          {!user && (
            <Alert icon={<IconLock size={20} />} color="orange" variant="light" w="100%">
              <Stack gap="sm">
                <Text size="sm" fw={600}>
                  Connexion requise
                </Text>
                <Text size="sm">
                  Vous devez être connecté pour accéder à la roue de la chance et gagner des codes
                  promo exclusifs !
                </Text>
                <Group>
                  <LoadingButton
                    size="sm"
                    variant="light"
                    color="orange"
                    leftSection={<IconLogin size={16} />}
                    onClick={() => {
                      handleClose();
                      router.push('/connexion');
                    }}
                  >
                    Se connecter
                  </LoadingButton>
                  <LoadingButton
                    size="sm"
                    variant="outline"
                    color="orange"
                    onClick={() => {
                      handleClose();
                      router.push('/inscription');
                    }}
                  >
                    Créer un compte
                  </LoadingButton>
                </Group>
              </Stack>
            </Alert>
          )}

          {/* User logged in */}
          {user && !loading && (
            <>
              {/* Admin Panel */}
              {isAdmin && (
                <>
                  <Paper
                    p="md"
                    radius="md"
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                    }}
                    w="100%"
                  >
                    <Group justify="space-between" mb="sm">
                      <Group gap="xs">
                        <IconSettings size={20} color="white" />
                        <Text size="sm" fw={700} c="white">
                          Console Admin
                        </Text>
                      </Group>
                      <Button
                        size="xs"
                        variant="white"
                        onClick={() => setShowAdminPanel(!showAdminPanel)}
                      >
                        {showAdminPanel ? 'Masquer' : 'Afficher'}
                      </Button>
                    </Group>

                    <Collapse in={showAdminPanel}>
                      <Stack gap="sm">
                        <Divider color="rgba(255, 255, 255, 0.3)" />

                        {/* État actuel */}
                        <Box>
                          <Text size="xs" c="rgba(255, 255, 255, 0.8)" mb={4}>
                            État actuel:
                          </Text>
                          <Group gap="xs">
                            <Badge color={hasSpunToday ? 'red' : 'green'} variant="filled">
                              {hasSpunToday ? 'A déjà joué' : 'Peut jouer'}
                            </Badge>
                            {forcedPrizeIndex !== null && (
                              <Badge color="yellow" variant="filled">
                                Prix forcé: {prizes[forcedPrizeIndex].option}
                              </Badge>
                            )}
                          </Group>
                        </Box>

                        {/* Forcer un gain */}
                        <Box>
                          <Select
                            label="Forcer un gain au prochain spin"
                            placeholder="Sélectionner un gain"
                            data={prizes.map((prize, index) => ({
                              value: index.toString(),
                              label: `${index} - ${prize.option} (${(prize.probability! * 100).toFixed(1)}%)`,
                            }))}
                            value={forcedPrizeIndex?.toString() || null}
                            onChange={(value) => setForcedPrizeIndex(value ? parseInt(value) : null)}
                            leftSection={<IconTarget size={16} />}
                            clearable
                            styles={{
                              input: {
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                              },
                            }}
                          />
                        </Box>

                        {/* Reset timer */}
                        <Button
                          variant="white"
                          color="grape"
                          leftSection={<IconRefresh size={16} />}
                          onClick={handleAdminReset}
                          fullWidth
                        >
                          Reset Timer 24h
                        </Button>

                        <Text size="xs" c="rgba(255, 255, 255, 0.7)" ta="center">
                          Les actions admin sont loggées dans la console
                        </Text>
                      </Stack>
                    </Collapse>
                  </Paper>
                </>
              )}

              {/* Message d'information */}
              {hasSpunToday && nextSpinDate ? (
                <Alert icon={<IconClock size={20} />} color="orange" variant="light" w="100%">
                  <Stack gap="xs">
                    <Text size="sm" fw={600} ta="center">
                      Prochain spin disponible dans :
                    </Text>
                    <Group justify="center" gap="xs">
                      <Badge size="lg" variant="filled" color="orange">
                        {String(countdown.hours).padStart(2, '0')}h
                      </Badge>
                      <Badge size="lg" variant="filled" color="orange">
                        {String(countdown.minutes).padStart(2, '0')}m
                      </Badge>
                      <Badge size="lg" variant="filled" color="orange">
                        {String(countdown.seconds).padStart(2, '0')}s
                      </Badge>
                    </Group>
                  </Stack>
                </Alert>
              ) : (
                <Text ta="center" c="dimmed" size="sm">
                  Tentez votre chance et gagnez un code promo exclusif !
                </Text>
              )}

              {/* Wheel */}
              <Box style={{
                position: 'relative',
                display: 'inline-block',
                overflow: 'hidden',
              }}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    display: 'inline-block',
                    lineHeight: 0,
                    position: 'relative',
                  }}
                >
                  <Wheel
                    mustStartSpinning={mustSpin}
                    prizeNumber={prizeNumber}
                    data={prizes}
                    onStopSpinning={handleStopSpinning}
                    backgroundColors={['#ffffff']}
                    textColors={['#ffffff']}
                    outerBorderColor="#dee2e6"
                    outerBorderWidth={8}
                    innerBorderColor="#fff"
                    innerBorderWidth={4}
                    innerRadius={20}
                    radiusLineColor="#dee2e6"
                    radiusLineWidth={2}
                    fontSize={15}
                    fontWeight={700}
                    textDistance={65}
                    perpendicularText={false}
                    spinDuration={1}
                  />

                  {/* Glossy overlay effect */}
                  <Box
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.15) 30%, transparent 70%)',
                      pointerEvents: 'none',
                      mixBlendMode: 'overlay',
                    }}
                  />
                </motion.div>

                {/* Center button or countdown */}
                <Box
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: mustSpin || hasSpunToday ? 'none' : 'auto',
                    zIndex: 10,
                  }}
                >
                  {/* SPIN Button - Affiché uniquement si l'utilisateur peut jouer */}
                  {!hasSpunToday && (
                    <LoadingButton
                      onClick={handleSpinClick}
                      disabled={mustSpin || hasSpunToday}
                      variant="gradient"
                      gradient={{ from: 'greenCBD', to: 'teal' }}
                      style={{
                        width: 120,
                        height: 120,
                        minWidth: 120,
                        minHeight: 120,
                        borderRadius: '50%',
                        fontSize: 18,
                        fontWeight: 900,
                        border: '4px solid white',
                        padding: 0,
                        boxShadow: '0 4px 16px rgba(38, 184, 114, 0.4)',
                      }}
                    >
                      SPIN!
                    </LoadingButton>
                  )}

                  {/* Countdown - Affiché si l'utilisateur a déjà joué */}
                  {hasSpunToday && (
                    <Box
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.95)',
                        border: '4px solid #ff6b6b',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 16px rgba(255, 107, 107, 0.4)',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      <Text size="sm" c="orange" fw={700} style={{ marginBottom: 2 }}>
                        {String(countdown.hours).padStart(2, '0')}h
                      </Text>
                      <Text size="sm" c="orange" fw={700}>
                        {String(countdown.minutes).padStart(2, '0')}m
                      </Text>
                      <Text size="sm" c="orange" fw={700}>
                        {String(countdown.seconds).padStart(2, '0')}s
                      </Text>
                    </Box>
                  )}
                </Box>
              </Box>

              {/* Result */}
              {wonPrize && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  style={{ width: '100%' }}
                >
                  <Paper
                    p="xl"
                    radius="lg"
                    style={{
                      background: wonPrize.value
                        ? 'linear-gradient(135deg, #26b872, #3fc384)'
                        : 'linear-gradient(135deg, #868e96, #495057)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
                    }}
                  >
                    <Stack gap="md" align="center">
                      {wonPrize.value ? (
                        <>
                          <motion.div
                            animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                            transition={{ duration: 0.5 }}
                          >
                            <IconSparkles size={52} color="white" />
                          </motion.div>
                          <Title order={2} c="white">
                            Félicitations ! 🎉
                          </Title>
                          <Text c="white" size="lg" fw={600}>
                            Vous avez gagné : {wonPrize.option}
                          </Text>
                          <LoadingButton
                            size="lg"
                            variant="white"
                            color="green"
                            leftSection={copied ? <IconCheck size={20} /> : <IconCopy size={20} />}
                            onClick={copyCode}
                            style={{
                              fontSize: 18,
                              fontWeight: 700,
                              padding: '16px 32px',
                            }}
                          >
                            {wonPrize.value}
                          </LoadingButton>
                          <Text size="sm" c="white" opacity={0.9}>
                            {copied ? '✓ Code copié !' : 'Cliquez pour copier le code'}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text c="white" size="xl" fw={700}>
                            {wonPrize.option} 😢
                          </Text>
                          <Text c="white" size="md">
                            Revenez dans :
                          </Text>
                          <Group justify="center" gap="xs">
                            <Box
                              style={{
                                background: 'rgba(255, 255, 255, 0.2)',
                                borderRadius: 8,
                                padding: '8px 12px',
                                backdropFilter: 'blur(10px)',
                              }}
                            >
                              <Text c="white" size="xl" fw={900}>
                                {String(countdown.hours).padStart(2, '0')}
                              </Text>
                              <Text c="white" size="xs" opacity={0.8}>
                                heures
                              </Text>
                            </Box>
                            <Box
                              style={{
                                background: 'rgba(255, 255, 255, 0.2)',
                                borderRadius: 8,
                                padding: '8px 12px',
                                backdropFilter: 'blur(10px)',
                              }}
                            >
                              <Text c="white" size="xl" fw={900}>
                                {String(countdown.minutes).padStart(2, '0')}
                              </Text>
                              <Text c="white" size="xs" opacity={0.8}>
                                minutes
                              </Text>
                            </Box>
                            <Box
                              style={{
                                background: 'rgba(255, 255, 255, 0.2)',
                                borderRadius: 8,
                                padding: '8px 12px',
                                backdropFilter: 'blur(10px)',
                              }}
                            >
                              <Text c="white" size="xl" fw={900}>
                                {String(countdown.seconds).padStart(2, '0')}
                              </Text>
                              <Text c="white" size="xs" opacity={0.8}>
                                secondes
                              </Text>
                            </Box>
                          </Group>
                          <Text c="white" size="sm" opacity={0.8}>
                            Chaque tentative est une nouvelle opportunité 🍀
                          </Text>
                        </>
                      )}
                    </Stack>
                  </Paper>
                </motion.div>
              )}

              {!wonPrize && !mustSpin && (
                <Paper
                  p="md"
                  radius="md"
                  style={{
                    background: 'rgba(38, 184, 114, 0.1)',
                    border: '2px solid rgba(38, 184, 114, 0.2)',
                  }}
                >
                  <Text size="sm" c="dimmed" ta="center" fw={500}>
                    ✨ Une chance par jour • Codes valables 24h
                  </Text>
                </Paper>
              )}
            </>
          )}
        </Stack>
      </Modal>
    </>
  );
}
