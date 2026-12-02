import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

declare global {
  interface ImportMeta {
    readonly env: { readonly VITE_API_URL?: string };
  }
}

Object.assign(globalThis, { __VITE_API_URL__: import.meta.env.VITE_API_URL });

const root = document.getElementById('root');
if (!root) throw new Error('No #root element in index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
