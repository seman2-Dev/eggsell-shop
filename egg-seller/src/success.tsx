import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import SuccessPage from './components/SuccessPage.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <SuccessPage />
    </StrictMode>,
);
