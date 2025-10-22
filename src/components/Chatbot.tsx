'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Paper,
  Stack,
  Text,
  TextInput,
  ActionIcon,
  ScrollArea,
  Group,
  Badge,
  Collapse,
  Button,
  Divider,
  Box,
} from '@mantine/core';
import {
  IconMessageCircle,
  IconSend,
  IconX,
  IconRobot,
  IconUser,
  IconSparkles,
} from '@tabler/icons-react';
import { searchFAQ, getPopularFAQ, getAllCategories } from '@/lib/chatbot/faq-service';
import { CATEGORY_LABELS, type FAQItem } from '@/lib/chatbot/faq-data';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: FAQItem[];
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);

  // Message d'accueil initial
  useEffect(() => {
    if (messages.length === 0) {
      const popularFAQs = getPopularFAQ();
      setMessages([
        {
          id: 'welcome',
          type: 'bot',
          content: 'Bonjour ! 👋 Je suis votre assistant virtuel. Comment puis-je vous aider aujourd\'hui ?',
          timestamp: new Date(),
          suggestions: popularFAQs,
        },
      ]);
    }
  }, []);

  // Scroll automatique vers le bas
  useEffect(() => {
    // Utiliser requestAnimationFrame pour s'assurer que le DOM est complètement rendu
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (viewport.current) {
          viewport.current.scrollTo({
            top: viewport.current.scrollHeight,
            behavior: 'smooth'
          });
        }
      });
    });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simuler un délai de réponse
    setTimeout(() => {
      const results = searchFAQ(input);

      let botMessage: Message;

      if (results.length > 0) {
        // Afficher la meilleure réponse
        const bestMatch = results[0];
        botMessage = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: bestMatch.answer,
          timestamp: new Date(),
          suggestions: results.slice(1, 4), // Suggestions supplémentaires
        };
      } else {
        // Aucune réponse trouvée
        botMessage = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content:
            'Je n\'ai pas trouvé de réponse précise à votre question. Voici quelques questions fréquentes qui pourraient vous aider :',
          timestamp: new Date(),
          suggestions: getPopularFAQ(),
        };
      }

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 800);
  };

  const handleSuggestionClick = (faq: FAQItem) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: faq.question,
      timestamp: new Date(),
    };

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: faq.answer,
      timestamp: new Date(),
      suggestions: searchFAQ(faq.question).slice(1, 4),
    };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    // Le scroll automatique est géré par le useEffect qui surveille les messages
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) {
    return (
      <ActionIcon
        size={60}
        radius="xl"
        variant="filled"
        color="greenCBD"
        style={{
          position: 'fixed',
          bottom: 80,
          left: 20,
          zIndex: 1000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}
        onClick={() => setIsOpen(true)}
      >
        <IconMessageCircle size={30} />
      </ActionIcon>
    );
  }

  return (
    <Paper
      shadow="xl"
      radius="lg"
      withBorder
      style={{
        position: 'fixed',
        bottom: 80,
        left: 20,
        width: 400,
        height: 600,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* En-tête */}
      <Group
        justify="space-between"
        p="md"
        style={{
          background: 'linear-gradient(135deg, var(--mantine-color-greenCBD-6) 0%, var(--mantine-color-greenCBD-7) 100%)',
          borderTopLeftRadius: 'var(--mantine-radius-lg)',
          borderTopRightRadius: 'var(--mantine-radius-lg)',
          color: 'white',
        }}
      >
        <Group gap="sm">
          <IconRobot size={24} />
          <div>
            <Text fw={600} size="lg">
              Assistant CBD
            </Text>
            <Text size="xs" opacity={0.9}>
              En ligne
            </Text>
          </div>
        </Group>
        <ActionIcon variant="subtle" color="white" onClick={() => setIsOpen(false)}>
          <IconX size={20} />
        </ActionIcon>
      </Group>

      {/* Messages */}
      <ScrollArea
        viewportRef={viewport}
        style={{ flex: 1 }}
        p="md"
        type="auto"
      >
        <Stack gap="md">
          {messages.map((message) => (
            <div key={message.id}>
              <Group
                gap="xs"
                align="flex-start"
                justify={message.type === 'user' ? 'flex-end' : 'flex-start'}
              >
                {message.type === 'bot' && (
                  <ActionIcon
                    size="sm"
                    radius="xl"
                    variant="light"
                    color="greenCBD"
                    style={{ marginTop: 4 }}
                  >
                    <IconRobot size={16} />
                  </ActionIcon>
                )}

                <Paper
                  p="sm"
                  radius="md"
                  style={{
                    maxWidth: '80%',
                    background:
                      message.type === 'user'
                        ? 'var(--mantine-color-greenCBD-6)'
                        : 'var(--mantine-color-gray-1)',
                    color: message.type === 'user' ? 'white' : 'inherit',
                  }}
                >
                  <Text
                    size="sm"
                    dangerouslySetInnerHTML={{ __html: message.content }}
                    style={{
                      '& a': {
                        color: message.type === 'user' ? 'white' : 'var(--mantine-color-greenCBD-6)',
                        textDecoration: 'underline',
                        fontWeight: 600,
                      }
                    }}
                  />
                  <Text
                    size="xs"
                    opacity={0.7}
                    mt={4}
                    ta={message.type === 'user' ? 'right' : 'left'}
                  >
                    {message.timestamp.toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </Paper>

                {message.type === 'user' && (
                  <ActionIcon
                    size="sm"
                    radius="xl"
                    variant="light"
                    color="blue"
                    style={{ marginTop: 4 }}
                  >
                    <IconUser size={16} />
                  </ActionIcon>
                )}
              </Group>

              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <Box mt="xs" ml={message.type === 'bot' ? 32 : 0}>
                  <Text size="xs" c="dimmed" mb="xs">
                    Questions suggérées :
                  </Text>
                  <Stack gap="xs">
                    {message.suggestions.map((faq) => (
                      <Button
                        key={faq.id}
                        variant="light"
                        size="xs"
                        leftSection={
                          <IconSparkles size={14} />
                        }
                        onClick={() => handleSuggestionClick(faq)}
                        fullWidth
                        style={{ justifyContent: 'flex-start' }}
                      >
                        {faq.question}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              )}
            </div>
          ))}

          {/* Animation de frappe */}
          {isTyping && (
            <Group gap="xs" align="flex-start">
              <ActionIcon
                size="sm"
                radius="xl"
                variant="light"
                color="greenCBD"
                style={{ marginTop: 4 }}
              >
                <IconRobot size={16} />
              </ActionIcon>
              <Paper
                p="sm"
                radius="md"
                style={{
                  background: 'var(--mantine-color-gray-1)',
                }}
              >
                <Group gap={4}>
                  <Box
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: 'var(--mantine-color-gray-5)',
                      animation: 'bounce 1.4s infinite',
                    }}
                  />
                  <Box
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: 'var(--mantine-color-gray-5)',
                      animation: 'bounce 1.4s infinite 0.2s',
                    }}
                  />
                  <Box
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: 'var(--mantine-color-gray-5)',
                      animation: 'bounce 1.4s infinite 0.4s',
                    }}
                  />
                </Group>
              </Paper>
            </Group>
          )}
        </Stack>
      </ScrollArea>

      <Divider />

      {/* Input */}
      <Group gap="xs" p="md" align="flex-end" wrap="nowrap">
        <TextInput
          placeholder="Posez votre question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{ flex: 1 }}
          disabled={isTyping}
        />
        <ActionIcon
          size="lg"
          radius="md"
          variant="filled"
          color="greenCBD"
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
        >
          <IconSend size={18} />
        </ActionIcon>
      </Group>

      <style jsx global>{`
        @keyframes bounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </Paper>
  );
}
