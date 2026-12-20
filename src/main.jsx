import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import SetupNotice from './components/SetupNotice.jsx';

const root = createRoot(document.getElementById('root'));
const missing =
  !import.meta.env.VITE_FIREBASE_API_KEY || !import.meta.env.VITE_FIREBASE_PROJECT_ID;

if (missing) {
  root.render(<SetupNotice />);
} else {
  import('./App.jsx').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
}
