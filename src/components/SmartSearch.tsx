'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  TextInput,
  Popover,
  Stack,
  Text,
  Group,
  Badge,
  Box,
  Image,
  ActionIcon,
  Divider,
} from '@mantine/core';
import { useClickOutside } from '@mantine/hooks';
import {
  IconSearch,
  IconClock,
  IconTrendingUp,
  IconX,
  IconSparkles,
} from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProducts } from '@/lib/hooks/useProducts';
import { Product } from '@/types';

export function SmartSearch() {
  const router = useRouter();
  const { products } = useProducts();
  const [opened, setOpened] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const ref = useClickOutside(() => {
    setOpened(false);
    setIsFocused(false);
  });

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load recent searches from localStorage
  useEffect(() => {
    if (!mounted) return;
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, [mounted]);

  // Trending searches (could be from analytics)
  const trendingSearches = ['Huile CBD 10%', 'Fleurs', 'Sommeil', 'Relaxation'];

  // Filter products based on search
  const filteredProducts = useMemo(() => {
    if (!searchValue.trim()) return [];

    const query = searchValue.toLowerCase();
    return products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      )
      .slice(0, 5); // Limit to 5 results
  }, [searchValue, products]);

  const handleSearch = (value: string) => {
    if (!value.trim()) return;

    // Save to recent searches
    const updated = [value, ...recentSearches.filter((s) => s !== value)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));

    // Navigate to products page with search
    router.push(`/produits?search=${encodeURIComponent(value)}`);
    setOpened(false);
    setSearchValue('');
  };

  const handleProductClick = (product: Product) => {
    router.push(`/produits/${product.id}`);
    setOpened(false);
    setSearchValue('');
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  return (
    <Box ref={ref}>
      <Popover
        opened={opened}
        onClose={() => {
          setOpened(false);
          setIsFocused(false);
        }}
        position="bottom-start"
        width="target"
        shadow="xl"
        radius="md"
        closeOnEscape={true}
      >
        <Popover.Target>
          <motion.div
            animate={{
              width: isFocused ? 320 : 180,
            }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            onHoverStart={() => setIsFocused(true)}
            onHoverEnd={() => {
              if (!opened) setIsFocused(false);
            }}
          >
          <TextInput
            placeholder={isFocused ? "Rechercher un produit, une catégorie..." : "Rechercher..."}
            leftSection={<IconSearch size={16} />}
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.currentTarget.value);
              setOpened(true);
            }}
            onFocus={() => {
              setOpened(true);
              setIsFocused(true);
            }}
            onBlur={() => {
              // Delay to allow click on dropdown items
              setTimeout(() => {
                if (!searchValue) {
                  setIsFocused(false);
                }
              }, 200);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch(searchValue);
              }
            }}
            size="sm"
            radius="xl"
            styles={{
              input: {
                border: '2px solid transparent',
                transition: 'all 0.3s ease',
                fontSize: '13px',
                '&:focus': {
                  border: '2px solid var(--mantine-color-greenCBD-6)',
                  boxShadow: '0 0 0 3px rgba(38, 184, 114, 0.1)',
                },
              },
            }}
          />
        </motion.div>
      </Popover.Target>

      <Popover.Dropdown
        style={{
          padding: 0,
          maxHeight: '70vh',
          overflowY: 'auto',
        }}
      >
        <Stack gap={0}>
          {/* Search Results */}
          {searchValue.trim() && filteredProducts.length > 0 && (
            <>
              <Box p="md" style={{ background: '#f8f9fa' }}>
                <Text size="xs" fw={600} c="dimmed" tt="uppercase">
                  Résultats ({filteredProducts.length})
                </Text>
              </Box>

              <AnimatePresence>
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Box
                      p="md"
                      onClick={() => handleProductClick(product)}
                      className="hover-lift"
                      style={{
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        borderBottom: '1px solid #f1f3f5',
                      }}
                    >
                      <Group wrap="nowrap">
                        <Box
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 8,
                            overflow: 'hidden',
                            background: 'var(--gradient-soft)',
                            flexShrink: 0,
                          }}
                        >
                          {product.image ? (
                            <Image src={product.image} alt={product.name} fit="cover" h={60} />
                          ) : (
                            <Box
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '100%',
                              }}
                            >
                              <Text size="xs" c="dimmed">
                                CBD
                              </Text>
                            </Box>
                          )}
                        </Box>

                        <Stack gap={4} style={{ flex: 1 }}>
                          <Text fw={600} size="sm" lineClamp={1}>
                            {product.name}
                          </Text>
                          <Group gap="xs">
                            <Badge size="xs" variant="light" color="green">
                              CBD {product.cbdContent}%
                            </Badge>
                            {product.featured && (
                              <Badge
                                size="xs"
                                variant="gradient"
                                gradient={{ from: 'orange', to: 'red' }}
                              >
                                Top
                              </Badge>
                            )}
                          </Group>
                        </Stack>

                        <Text fw={700} c="greenCBD">
                          {product.price.toFixed(2)} €
                        </Text>
                      </Group>
                    </Box>
                  </motion.div>
                ))}
              </AnimatePresence>

              <Divider />
            </>
          )}

          {/* No results */}
          {searchValue.trim() && filteredProducts.length === 0 && (
            <Box p="xl" style={{ textAlign: 'center' }}>
              <Text c="dimmed" size="sm">
                Aucun produit trouvé pour "{searchValue}"
              </Text>
            </Box>
          )}

          {/* Recent Searches */}
          {!searchValue.trim() && recentSearches.length > 0 && (
            <>
              <Group justify="space-between" p="md" style={{ background: '#f8f9fa' }}>
                <Group gap="xs">
                  <IconClock size={16} color="gray" />
                  <Text size="xs" fw={600} c="dimmed" tt="uppercase">
                    Recherches récentes
                  </Text>
                </Group>
                <ActionIcon
                  size="xs"
                  variant="subtle"
                  color="gray"
                  onClick={clearRecentSearches}
                >
                  <IconX size={14} />
                </ActionIcon>
              </Group>

              <Stack gap={0}>
                {recentSearches.map((search) => (
                  <Box
                    key={search}
                    p="sm"
                    px="md"
                    onClick={() => {
                      setSearchValue(search);
                      handleSearch(search);
                    }}
                    className="hover-lift"
                    style={{
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      borderBottom: '1px solid #f1f3f5',
                    }}
                  >
                    <Group gap="xs">
                      <IconClock size={16} color="gray" />
                      <Text size="sm">{search}</Text>
                    </Group>
                  </Box>
                ))}
              </Stack>

              <Divider />
            </>
          )}

          {/* Trending Searches */}
          {!searchValue.trim() && (
            <>
              <Group gap="xs" p="md" style={{ background: '#f8f9fa' }}>
                <IconTrendingUp size={16} color="orange" />
                <Text size="xs" fw={600} c="dimmed" tt="uppercase">
                  Tendances
                </Text>
              </Group>

              <Stack gap={0}>
                {trendingSearches.map((search) => (
                  <Box
                    key={search}
                    p="sm"
                    px="md"
                    onClick={() => {
                      setSearchValue(search);
                      handleSearch(search);
                    }}
                    className="hover-lift"
                    style={{
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      borderBottom: '1px solid #f1f3f5',
                    }}
                  >
                    <Group gap="xs">
                      <IconSparkles size={16} color="orange" />
                      <Text size="sm">{search}</Text>
                      <Badge size="xs" variant="dot" color="orange" ml="auto">
                        Populaire
                      </Badge>
                    </Group>
                  </Box>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </Popover.Dropdown>
    </Popover>
    </Box>
  );
}
