'use client';

import { useState, useEffect } from 'react';
import { Modal, Stack, Text, Title, Box, Group, Divider } from '@mantine/core';
import { IconAlertTriangle, IconCheck, IconX } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { LoadingButton } from '@/components/LoadingButton';

const AGE_VERIFICATION_KEY = 'cbd_age_verified';

export function AgeVerificationModal() {
  const [opened, setOpened] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Vérifier si l'utilisateur a déjà confirmé son âge
    const verified = localStorage.getItem(AGE_VERIFICATION_KEY);
    if (!verified) {
      // Petit délai pour l'animation
      setTimeout(() => setOpened(true), 500);
    } else {
      setIsVerified(true);
    }
  }, [mounted]);

  const handleAccept = () => {
    localStorage.setItem(AGE_VERIFICATION_KEY, 'true');
    setIsVerified(true);
    setOpened(false);
  };

  const handleReject = () => {
    // Rediriger vers un site d'information sur le CBD
    window.location.href = 'https://www.economie.gouv.fr/cedef/fiches-pratiques/comment-est-encadree-la-vente-de-cbd-cannabidiol';
  };

  // Ne rien afficher avant le montage pour éviter les erreurs d'hydratation
  if (!mounted) {
    return null;
  }

  // Ne pas afficher le contenu tant que non vérifié
  if (!isVerified && !opened) {
    return (
      <Box
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.95)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Text c="white" size="xl">
            Chargement...
          </Text>
        </motion.div>
      </Box>
    );
  }

  return (
    <Modal
      opened={opened}
      onClose={() => {}} // Non fermable
      withCloseButton={false}
      closeOnClickOutside={false}
      closeOnEscape={false}
      centered
      size="md"
      padding={0}
      styles={{
        content: {
          overflow: 'visible',
          maxHeight: '90vh',
        },
        body: {
          maxHeight: '80vh',
          overflowY: 'auto',
        },
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header avec gradient */}
        <Box
          p="xl"
          style={{
            background: 'linear-gradient(135deg, #26b872 0%, #1ab368 100%)',
            textAlign: 'center',
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <IconAlertTriangle size={64} color="white" />
          </motion.div>
          <Title order={2} c="white" mt="md">
            Vérification d'âge
          </Title>
          <Text c="white" size="sm" mt="xs" opacity={0.9}>
            Accès réservé aux personnes majeures
          </Text>
        </Box>

        {/* Content */}
        <Box p="xl">
          <Stack gap="lg">
            {/* Question de vérification - EN PREMIER */}
            <Box style={{ textAlign: 'center' }}>
              <Text fw={700} size="xl" mb="sm">
                Avez-vous 18 ans ou plus ?
              </Text>
              <Text size="sm" c="dimmed" mb="lg">
                La vente de CBD est strictement interdite aux mineurs
              </Text>

              <Stack gap="md">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <LoadingButton
                    size="xl"
                    fullWidth
                    variant="gradient"
                    gradient={{ from: 'greenCBD', to: 'teal' }}
                    leftSection={<IconCheck size={24} />}
                    onClick={handleAccept}
                    style={{
                      boxShadow: '0 4px 20px rgba(38, 184, 114, 0.3)',
                      fontSize: '18px',
                      height: '60px',
                    }}
                  >
                    Oui, j'ai 18 ans ou plus
                  </LoadingButton>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <LoadingButton
                    size="xl"
                    fullWidth
                    variant="outline"
                    color="red"
                    leftSection={<IconX size={24} />}
                    onClick={handleReject}
                    style={{
                      height: '60px',
                      fontSize: '18px',
                    }}
                  >
                    Non, j'ai moins de 18 ans
                  </LoadingButton>
                </motion.div>
              </Stack>
            </Box>

            <Divider />

            {/* Avertissement principal */}
            <Box
              p="md"
              style={{
                background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
                borderRadius: 12,
                border: '2px solid #ff9800',
              }}
            >
              <Group gap="xs" mb="xs">
                <IconAlertTriangle size={20} color="#ff9800" />
                <Text fw={700} size="sm" c="#ff9800">
                  OBLIGATION LÉGALE
                </Text>
              </Group>
              <Text size="xs" fw={500}>
                Vente interdite aux mineurs. En accédant au site, vous certifiez sur l'honneur être majeur(e).
              </Text>
            </Box>

            {/* Informations légales condensées */}
            <Box
              component="ul"
              style={{
                paddingLeft: 20,
                margin: 0,
              }}
            >
              <li>
                <Text size="xs" c="dimmed">
                  THC {'<'} 0,3% (conforme loi française)
                </Text>
              </li>
              <li>
                <Text size="xs" c="dimmed">
                  Le CBD n'est pas un médicament
                </Text>
              </li>
              <li>
                <Text size="xs" c="dimmed">
                  Déconseillé aux femmes enceintes/allaitantes
                </Text>
              </li>
            </Box>

            {/* Footer légal */}
            <Text size="xs" c="dimmed" ta="center">
              Les données sont stockées localement (RGPD).
            </Text>
          </Stack>
        </Box>
      </motion.div>
    </Modal>
  );
}
