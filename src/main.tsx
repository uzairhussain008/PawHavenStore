import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;

// Hydrate pre-rendered static HTML in production builds; mount cleanly in dev SPA mode
if (container.hasChildNodes() && !import.meta.env.DEV) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}
