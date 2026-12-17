import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { DataProvider } from './DataContext';
import { startToeicReviewBridge } from './toeicReviewBridge';
if (window.parent !== window && new URLSearchParams(window.location.search).get('toeicReviewBridge') === '1') {
  startToeicReviewBridge();
} else {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <DataProvider>
        <App />
      </DataProvider>
    </React.StrictMode>
  );
}
