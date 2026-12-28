import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './ui/gaya/dasar.css';
import { Aplikasi } from './ui/Aplikasi';

createRoot(document.getElementById('akar')!).render(<StrictMode><Aplikasi /></StrictMode>);
