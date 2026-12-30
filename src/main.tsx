import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { LiveMenuProvider } from './context/LiveMenuContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LiveMenuProvider>
      <App />
    </LiveMenuProvider>
  </StrictMode>
);
