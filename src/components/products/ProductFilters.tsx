'use client';

import {
  Stack,
  Select,
  MultiSelect,
  RangeSlider,
  Text,
  Checkbox,
  Divider,
  Button,
  Group,
  Collapse,
  Box,
} from '@mantine/core';
import { IconFilter, IconX, IconChevronDown } from '@tabler/icons-react';
import { useState } from 'react';

export interface ProductFiltersState {
  categories: string[];
  priceRange: [number, number];
  cbdRange: [number, number];
  inStock: boolean;
  sortBy: string;
}

interface ProductFiltersProps {
  filters: ProductFiltersState;
  onFiltersChange: (filters: ProductFiltersState) => void;
  onReset: () => void;
  compact?: boolean;
}

const CATEGORIES = [
  { value: 'huiles', label: 'Huiles CBD' },
  { value: 'fleurs', label: 'Fleurs CBD' },
  { value: 'cosmetiques', label: 'Cosmétiques' },
  { value: 'infusions', label: 'Infusions' },
  { value: 'resines', label: 'Résines' },
  { value: 'alimentaire', label: 'Alimentaire' },
  { value: 'vapotage', label: 'Vapotage' },
];

const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Nom (A-Z)' },
  { value: 'name-desc', label: 'Nom (Z-A)' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'cbd-asc', label: 'CBD croissant' },
  { value: 'cbd-desc', label: 'CBD décroissant' },
  { value: 'rating-desc', label: 'Meilleures notes' },
];

export function ProductFilters({
  filters,
  onFiltersChange,
  onReset,
  compact = false,
}: ProductFiltersProps) {
  const [expanded, setExpanded] = useState(!compact);

  const handleCategoryChange = (categories: string[]) => {
    onFiltersChange({ ...filters, categories });
  };

  const handlePriceChange = (range: [number, number]) => {
    onFiltersChange({ ...filters, priceRange: range });
  };

  const handleCbdChange = (range: [number, number]) => {
    onFiltersChange({ ...filters, cbdRange: range });
  };

  const handleInStockChange = (checked: boolean) => {
    onFiltersChange({ ...filters, inStock: checked });
  };

  const handleSortChange = (value: string | null) => {
    if (value) {
      onFiltersChange({ ...filters, sortBy: value });
    }
  };

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 200 ||
    filters.cbdRange[0] > 0 ||
    filters.cbdRange[1] < 30 ||
    filters.inStock;

  return (
    <Stack gap="md">
      {compact && (
        <Group justify="space-between">
          <Button
            variant="light"
            leftSection={<IconFilter size={16} />}
            rightSection={<IconChevronDown size={16} />}
            onClick={() => setExpanded(!expanded)}
          >
            Filtres {hasActiveFilters && `(${getActiveFiltersCount(filters)})`}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="subtle"
              color="red"
              leftSection={<IconX size={16} />}
              onClick={onReset}
              size="sm"
            >
              Réinitialiser
            </Button>
          )}
        </Group>
      )}

      <Collapse in={expanded}>
        <Stack gap="lg">
          {/* Sort */}
          <div>
            <Text fw={600} size="sm" mb="xs">
              Trier par
            </Text>
            <Select
              data={SORT_OPTIONS}
              value={filters.sortBy}
              onChange={handleSortChange}
              placeholder="Choisir un tri"
            />
          </div>

          <Divider />

          {/* Categories */}
          <div>
            <Text fw={600} size="sm" mb="xs">
              Catégories
            </Text>
            <MultiSelect
              data={CATEGORIES}
              value={filters.categories}
              onChange={handleCategoryChange}
              placeholder="Toutes les catégories"
              searchable
              clearable
            />
          </div>

          <Divider />

          {/* Price Range */}
          <div>
            <Group justify="space-between" mb="xs">
              <Text fw={600} size="sm">
                Prix
              </Text>
              <Text size="sm" c="dimmed">
                {filters.priceRange[0]}€ - {filters.priceRange[1]}€
              </Text>
            </Group>
            <RangeSlider
              min={0}
              max={200}
              step={5}
              value={filters.priceRange}
              onChange={handlePriceChange}
              marks={[
                { value: 0, label: '0€' },
                { value: 50, label: '50€' },
                { value: 100, label: '100€' },
                { value: 150, label: '150€' },
                { value: 200, label: '200€+' },
              ]}
              color="greenCBD"
            />
          </div>

          <Divider />

          {/* CBD Range */}
          <div>
            <Group justify="space-between" mb="xs">
              <Text fw={600} size="sm">
                Taux de CBD
              </Text>
              <Text size="sm" c="dimmed">
                {filters.cbdRange[0]}% - {filters.cbdRange[1]}%
              </Text>
            </Group>
            <RangeSlider
              min={0}
              max={30}
              step={1}
              value={filters.cbdRange}
              onChange={handleCbdChange}
              marks={[
                { value: 0, label: '0%' },
                { value: 10, label: '10%' },
                { value: 20, label: '20%' },
                { value: 30, label: '30%+' },
              ]}
              color="greenCBD"
            />
          </div>

          <Divider />

          {/* Stock */}
          <div>
            <Checkbox
              label="En stock uniquement"
              checked={filters.inStock}
              onChange={(e) => handleInStockChange(e.currentTarget.checked)}
            />
          </div>

          {!compact && hasActiveFilters && (
            <>
              <Divider />
              <Button
                variant="outline"
                color="red"
                leftSection={<IconX size={16} />}
                onClick={onReset}
                fullWidth
              >
                Réinitialiser les filtres
              </Button>
            </>
          )}
        </Stack>
      </Collapse>
    </Stack>
  );
}

function getActiveFiltersCount(filters: ProductFiltersState): number {
  let count = 0;

  if (filters.categories.length > 0) count++;
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < 200) count++;
  if (filters.cbdRange[0] > 0 || filters.cbdRange[1] < 30) count++;
  if (filters.inStock) count++;

  return count;
}

/**
 * Hook pour gérer l'état des filtres
 */
export function useProductFilters(initialFilters?: Partial<ProductFiltersState>) {
  const defaultFilters: ProductFiltersState = {
    categories: [],
    priceRange: [0, 200],
    cbdRange: [0, 30],
    inStock: false,
    sortBy: 'name-asc',
    ...initialFilters,
  };

  const [filters, setFilters] = useState<ProductFiltersState>(defaultFilters);

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  return {
    filters,
    setFilters,
    resetFilters,
  };
}
