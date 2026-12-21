import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/postcss';
import path from 'node:path';
const pagesPath = process.env.FRESHROUTE_BASE_PATH ?? '/FreshRouteMD/';
const base = `/${pagesPath.split('/').filter(Boolean).join('/')}${pagesPath.split('/').filter(Boolean).length ? '/' : ''}`;
export default defineConfig({base,plugins:[react()],css:{postcss:{plugins:[tailwind()]}},resolve:{alias:{'@':path.resolve('.'),'next/link':path.resolve('pages/link.tsx'),'next/navigation':path.resolve('pages/navigation.ts')}},build:{outDir:'dist-pages'}});
