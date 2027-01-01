import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const warn = [
  '@typescript-eslint/no-explicit-any', '@typescript-eslint/ban-ts-comment', '@next/next/no-html-link-for-pages',
  'react-hooks/refs', 'react-hooks/set-state-in-effect', 'react-hooks/static-components', 'react-hooks/purity', 'react-hooks/immutability',
];

const config = [
  { ignores: ['.next*/**', '.open-next/**', '**/*.cjs', 'node_modules/**', 'next-env.d.ts'] },
  ...next,
  ...typescript,
  {
    rules: {
      // Gambar tema sudah diperkecil sendiri dan ukurannya ditulis di tempat
      '@next/next/no-img-element': 'off',
      // Saran dari React Compiler yang belum dipakai: cukup peringatan
      ...Object.fromEntries(warn.map((rule) => [rule, 'warn'])),
    },
  },
];
export default config;
