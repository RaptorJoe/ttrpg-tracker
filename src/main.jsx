import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './contexts/ThemeProvider.jsx';
import { GlobalStyle } from './styles/GlobalStyle.js';
import { SystemProvider } from './contexts/SystemContext.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <SystemProvider>
          <GlobalStyle />
          <App />
        </SystemProvider>
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>
);
