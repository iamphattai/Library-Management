import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import { App } from '@/App';
import '@/styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Không tìm thấy phần tử gốc #root trong index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        gutter={10}
        containerStyle={{
          top: 16,
          right: 16,
        }}
        toastOptions={{
          duration: 3500,
          style: {
            background: '#FFFFFF',
            color: '#171717',
            border: '1px solid #E5E7EB',
            borderRadius: '0.75rem',
            padding: '12px 14px',
            maxWidth: '420px',
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: '1.45',
            fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
            boxShadow: '0 8px 24px rgba(23, 23, 23, 0.10)',
          },
          success: {
            style: {
              borderLeft: '4px solid #43A047',
            },
            iconTheme: {
              primary: '#43A047',
              secondary: '#FFFFFF',
            },
          },
          error: {
            duration: 4500,
            style: {
              borderLeft: '4px solid #DC2626',
            },
            iconTheme: {
              primary: '#DC2626',
              secondary: '#FFFFFF',
            },
          },
          loading: {
            style: {
              borderLeft: '4px solid #171717',
            },
            iconTheme: {
              primary: '#171717',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
