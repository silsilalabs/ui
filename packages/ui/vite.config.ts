import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const r = (p: string) => resolve(import.meta.dirname, p);

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 16384,
    cssCodeSplit: false,
    emptyOutDir: true,
    lib: {
      formats: ['es'],
      entry: {
        index: r('src/index.ts'),
        'lib/variants': r('src/lib/variants.ts'),
        'foundations/ThemeProvider': r('src/foundations/ThemeProvider.tsx'),
        'foundations/MessagesContext': r('src/foundations/MessagesContext.tsx'),
        'foundations/Stack': r('src/foundations/Stack.tsx'),
        'foundations/Inline': r('src/foundations/Inline.tsx'),
        'foundations/Grid': r('src/foundations/Grid.tsx'),
        'foundations/Text': r('src/foundations/Text.tsx'),
        'foundations/Heading': r('src/foundations/Heading.tsx'),
        'foundations/Icon': r('src/foundations/Icon.tsx'),
        'foundations/VisuallyHidden': r('src/foundations/VisuallyHidden.tsx'),
        'foundations/Divider': r('src/foundations/Divider.tsx'),
        'foundations/Logo': r('src/foundations/Logo.tsx'),
        'foundations/AppIcon': r('src/foundations/AppIcon.tsx'),
      },
      cssFileName: 'styles',
    },
    rolldownOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'lucide-react',
        'react-aria-components',
        '@internationalized/date',
        '@silsilalabs/tokens',
        '@silsilalabs/messages',
      ],
    },
  },
});
