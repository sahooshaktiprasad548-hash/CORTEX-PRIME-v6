import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Polyfill process.env for the provided API key as requested by the user.
// In a real build environment, this would be handled by Vite/Webpack/Next.js environment variables.
// This allows the service layer to strictly adhere to process.env.API_KEY usage.
if (typeof window !== 'undefined') {
  const win = window as any;
  win.process = {
    ...win.process,
    env: {
      ...win.process?.env,
      API_KEY: "AIzaSyDvdbRZ2K9QofrZI53G_qk2QCmkaRijvNc"
    }
  };
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);