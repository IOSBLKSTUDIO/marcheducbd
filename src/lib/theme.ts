import { createTheme, MantineColorsTuple } from '@mantine/core';

const greenCBD: MantineColorsTuple = [
  '#e7f9f0',
  '#d0f0e0',
  '#a0e1c1',
  '#6dd2a1',
  '#3fc384',
  '#26b872',
  '#1ab368',
  '#0f9d58',
  '#058b4e',
  '#007842',
];

const purple: MantineColorsTuple = [
  '#f5f0ff',
  '#e6ddf5',
  '#c9b8e4',
  '#ab90d4',
  '#916dc6',
  '#8057be',
  '#774cbb',
  '#653ea5',
  '#593794',
  '#4b2f82',
];

export const theme = createTheme({
  colors: {
    greenCBD,
    purple,
  },
  primaryColor: 'greenCBD',
  defaultRadius: 'md',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontWeight: '700',
  },
  components: {
    Button: {
      defaultProps: {
        size: 'md',
      },
      styles: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    Card: {
      defaultProps: {
        shadow: 'sm',
        padding: 'lg',
        radius: 'md',
      },
      styles: {
        root: {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 'var(--mantine-shadow-md)',
          },
        },
      },
    },
  },
});
