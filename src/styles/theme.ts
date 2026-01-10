import { createTheme, rem } from '@mantine/core';

export const theme = createTheme({
  fontFamily: '"Space Grotesk", sans-serif',
  headings: {
    fontFamily: '"Fraunces", serif',
    fontWeight: '700'
  },
  primaryColor: 'ocean',
  defaultRadius: 'md',
  colors: {
    ocean: [
      '#e6f4f2',
      '#c7e7e3',
      '#a2d8d2',
      '#7ac8c0',
      '#53b8af',
      '#37a399',
      '#2a837b',
      '#206662',
      '#184b48',
      '#103231'
    ],
    sunset: [
      '#fff1e6',
      '#ffd5bb',
      '#ffb68f',
      '#ff9463',
      '#ff7440',
      '#f85e2f',
      '#d44823',
      '#ad371b',
      '#872915',
      '#611c0f'
    ]
  },
  components: {
    Button: {
      styles: {
        root: {
          fontWeight: 600,
          letterSpacing: '0.02em'
        }
      }
    },
    Card: {
      styles: {
        root: {
          border: `${rem(1)} solid rgba(20, 54, 56, 0.12)`,
          boxShadow: '0 24px 60px rgba(15, 40, 40, 0.12)'
        }
      }
    }
  }
});
