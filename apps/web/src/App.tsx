import { staticDemo } from './lib/api';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './lib/i18n';
import { DashboardPage } from './pages/DashboardPage';
import { VerifyPage } from './pages/VerifyPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify/:code" element={<VerifyPage />} />
          {!staticDemo && <Route path="/admin" element={<AdminPage />} />}
          <Route path="*" element={<DashboardPage />} />
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  );
}

export default App;
