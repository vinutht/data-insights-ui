import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

// Global styles for react-grid-layout
import 'react-grid-layout/css/styles.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
