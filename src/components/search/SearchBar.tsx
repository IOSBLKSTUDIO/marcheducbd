'use client';

import { useState, useEffect, useRef } from 'react';
import {
  TextInput,
  Popover,
  Stack,
  Text,
  Group,
  Box,
  Image,
  Loader,
  Badge,
  ScrollArea,
} from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';
import { useDebouncedValue } from '@mantine/hooks';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (searchTerm: string) => void;
}

export function SearchBar({ placeholder = 'Rechercher un produit...', onSearch }: SearchBarProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebouncedValue(searchTerm, 300);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const searchProducts = async () => {
      if (!debouncedSearch || debouncedSearch.length < 2) {
        setResults([]);
        setOpened(false);
        return;
      }

      try {
        setLoading(true);

        // Recherche simple dans le nom du produit
        const searchLower = debouncedSearch.toLowerCase();
        const productsRef = collection(db, 'products');

        // Firebase ne supporte pas LIKE, donc on récupère tous les produits et on filtre côté client
        const q = query(productsRef, orderBy('name'), limit(50));
        const snapshot = await getDocs(q);

        const searchResults = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as Product))
          .filter((product) => {
            const nameMatch = product.name.toLowerCase().includes(searchLower);
            const descMatch = product.description?.toLowerCase().includes(searchLower);
            const categoryMatch = product.category.toLowerCase().includes(searchLower);
            return nameMatch || descMatch || categoryMatch;
          })
          .slice(0, 5);

        setResults(searchResults);
        setOpened(searchResults.length > 0);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    searchProducts();
  }, [debouncedSearch]);

  const handleProductClick = (productId: string) => {
    setSearchTerm('');
    setResults([]);
    setOpened(false);
    router.push(`/produits/${productId}`);
  };

  const handleClear = () => {
    setSearchTerm('');
    setResults([]);
    setOpened(false);
    inputRef.current?.focus();
  };

  return (
    <Popover
      width="target"
      position="bottom-start"
      shadow="md"
      opened={opened}
      onChange={setOpened}
    >
      <Popover.Target>
        <TextInput
          ref={inputRef}
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftSection={loading ? <Loader size={16} /> : <IconSearch size={16} />}
          rightSection={
            searchTerm && (
              <IconX
                size={16}
                style={{ cursor: 'pointer' }}
                onClick={handleClear}
              />
            )
          }
          size="md"
          radius="md"
          style={{ flex: 1 }}
        />
      </Popover.Target>

      <Popover.Dropdown p={0}>
        <ScrollArea style={{ maxHeight: 400 }}>
          <Stack gap={0}>
            {results.length === 0 && debouncedSearch && (
              <Box p="md" ta="center">
                <Text size="sm" c="dimmed">
                  Aucun résultat trouvé
                </Text>
              </Box>
            )}

            {results.map((product) => (
              <Box
                key={product.id}
                p="md"
                style={{
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--mantine-color-gray-2)',
                  ':hover': {
                    background: 'var(--mantine-color-gray-0)',
                  },
                }}
                onClick={() => handleProductClick(product.id)}
              >
                <Group gap="md">
                  <Box
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 'var(--mantine-radius-sm)',
                      overflow: 'hidden',
                      background: 'var(--gradient-soft)',
                    }}
                  >
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fit="cover"
                        width={50}
                        height={50}
                      />
                    ) : (
                      <Box
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text size="xs" c="dimmed">
                          CBD
                        </Text>
                      </Box>
                    )}
                  </Box>

                  <Stack gap={4} style={{ flex: 1 }}>
                    <Text size="sm" fw={600} lineClamp={1}>
                      {product.name}
                    </Text>
                    <Group gap="xs">
                      <Badge size="xs" variant="light" color="greenCBD">
                        CBD {product.cbdContent}%
                      </Badge>
                      {product.stock === 0 && (
                        <Badge size="xs" color="red">
                          Rupture
                        </Badge>
                      )}
                    </Group>
                  </Stack>

                  <Text size="sm" fw={700} c="greenCBD">
                    {product.price.toFixed(2)} €
                  </Text>
                </Group>
              </Box>
            ))}
          </Stack>
        </ScrollArea>
      </Popover.Dropdown>
    </Popover>
  );
}
