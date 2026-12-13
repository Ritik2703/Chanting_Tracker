import React from 'react';import {createRoot} from 'react-dom/client';
import '@fontsource/outfit/400.css';import '@fontsource/outfit/600.css';import '@fontsource/outfit/700.css';import '@fontsource/tiro-devanagari-hindi/400.css';
import './styles.css';import App from './App.jsx';import {registerSW} from 'virtual:pwa-register';
registerSW({immediate:true});createRoot(document.getElementById('root')).render(<App/>);
