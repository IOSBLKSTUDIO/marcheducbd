'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Modal,
  Stack,
  Text,
  Box,
  Group,
  Progress,
  Title,
  Badge,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconSparkles,
  IconMoodSmile,
  IconBed,
  IconBrain,
  IconHeart,
  IconRun,
  IconChevronRight,
} from '@tabler/icons-react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';

interface Question {
  id: number;
  question: string;
  icon: React.ReactNode;
  options: {
    label: string;
    value: string;
    category: string[];
  }[];
}

const questions: Question[] = [
  {
    id: 1,
    question: 'Quel est votre objectif principal ?',
    icon: <IconSparkles size={32} />,
    options: [
      {
        label: 'Me relaxer',
        value: 'relaxation',
        category: ['huiles', 'fleurs', 'infusions'],
      },
      {
        label: 'Mieux dormir',
        value: 'sleep',
        category: ['huiles', 'infusions'],
      },
      {
        label: 'Gérer le stress',
        value: 'stress',
        category: ['huiles', 'fleurs', 'vapotage'],
      },
      {
        label: 'Soulager des douleurs',
        value: 'pain',
        category: ['huiles', 'cosmetiques'],
      },
    ],
  },
  {
    id: 2,
    question: 'Quelle forme préférez-vous ?',
    icon: <IconHeart size={32} />,
    options: [
      {
        label: 'Huile (sublingual)',
        value: 'oil',
        category: ['huiles'],
      },
      {
        label: 'Fleurs (vaporisation)',
        value: 'flower',
        category: ['fleurs', 'vapotage'],
      },
      {
        label: 'Infusion (boisson)',
        value: 'tea',
        category: ['infusions'],
      },
      {
        label: 'Cosmétique (topique)',
        value: 'cosmetic',
        category: ['cosmetiques'],
      },
    ],
  },
  {
    id: 3,
    question: 'Quel moment de la journée ?',
    icon: <IconBed size={32} />,
    options: [
      {
        label: 'Matin (réveil)',
        value: 'morning',
        category: ['huiles', 'infusions'],
      },
      {
        label: 'Journée (travail)',
        value: 'day',
        category: ['huiles', 'fleurs'],
      },
      {
        label: 'Soirée (détente)',
        value: 'evening',
        category: ['fleurs', 'infusions', 'vapotage'],
      },
      {
        label: 'Nuit (sommeil)',
        value: 'night',
        category: ['huiles', 'infusions'],
      },
    ],
  },
  {
    id: 4,
    question: 'Votre niveau d\'expérience avec le CBD ?',
    icon: <IconBrain size={32} />,
    options: [
      {
        label: 'Débutant',
        value: 'beginner',
        category: ['huiles', 'infusions'],
      },
      {
        label: 'Intermédiaire',
        value: 'intermediate',
        category: ['huiles', 'fleurs'],
      },
      {
        label: 'Expérimenté',
        value: 'advanced',
        category: ['fleurs', 'resines', 'vapotage'],
      },
    ],
  },
];

interface CBDQuizProps {
  opened: boolean;
  onClose: () => void;
}

export function CBDQuiz({ opened, onClose }: CBDQuizProps) {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswer = (value: string) => {
    setSelectedOption(value);
    setTimeout(() => {
      const newAnswers = [...answers, value];
      setAnswers(newAnswers);

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
      } else {
        // Quiz completed - calculate results
        const categoryCount: Record<string, number> = {};

        questions.forEach((q, index) => {
          const answer = newAnswers[index];
          const option = q.options.find((opt) => opt.value === answer);
          option?.category.forEach((cat) => {
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
          });
        });

        const bestCategory = Object.entries(categoryCount).sort(
          ([, a], [, b]) => b - a
        )[0][0];

        onClose();
        router.push(`/produits?category=${bestCategory}`);
      }
    }, 300);
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedOption(null);
  };

  const currentQ = questions[currentQuestion];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      centered
      withCloseButton={false}
      padding={0}
      styles={{
        content: {
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)',
        },
      }}
    >
      <Box p="xl">
        <Stack gap="xl">
          {/* Header */}
          <Stack gap="xs">
            <Group justify="space-between">
              <Badge variant="light" color="greenCBD" size="lg">
                Question {currentQuestion + 1}/{questions.length}
              </Badge>
              <LoadingButton variant="subtle" size="xs" onClick={onClose}>
                Fermer
              </LoadingButton>
            </Group>
            <Progress value={progress} size="sm" radius="xl" color="greenCBD" animated />
          </Stack>

          {/* Question */}
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Stack gap="md" align="center">
              <Box
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'var(--gradient-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#26b872',
                }}
              >
                {currentQ.icon}
              </Box>

              <Title order={3} ta="center">
                {currentQ.question}
              </Title>

              <Text c="dimmed" size="sm" ta="center">
                Swipez ou cliquez pour répondre
              </Text>
            </Stack>
          </motion.div>

          {/* Options */}
          <Stack gap="md">
            {currentQ.options.map((option, index) => (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Box
                  onClick={() => handleAnswer(option.value)}
                  className="glass-card hover-glow"
                  p="lg"
                  style={{
                    cursor: 'pointer',
                    border:
                      selectedOption === option.value
                        ? '2px solid #26b872'
                        : '2px solid transparent',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Group justify="space-between">
                    <Text fw={600} size="lg">
                      {option.label}
                    </Text>
                    <IconChevronRight
                      size={24}
                      color={selectedOption === option.value ? '#26b872' : '#868e96'}
                    />
                  </Group>
                </Box>
              </motion.div>
            ))}
          </Stack>

          {/* Navigation */}
          {currentQuestion > 0 && (
            <LoadingButton variant="subtle" onClick={handleReset} fullWidth>
              Recommencer
            </LoadingButton>
          )}
        </Stack>
      </Box>
    </Modal>
  );
}
