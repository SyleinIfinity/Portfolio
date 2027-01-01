import { staticDemo } from './lib/api';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AiIntroProvider } from './lib/ai-intro';
import { CursorProvider } from './lib/cursor';
import { I18nProvider } from './lib/i18n';
import { PortfolioProvider } from './lib/portfolio-context';
import { ThemeProvider } from './lib/theme';
import { Layout } from './components/layout/Layout';
import { CustomCursor } from './features/effects/CustomCursor';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { VerifyPage } from './pages/VerifyPage';

export function App() {
  return (
    <ThemeProvider>
      <CursorProvider>
        <I18nProvider>
          <PortfolioProvider>
            <BrowserRouter>
              <AiIntroProvider>
                <CustomCursor />
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/skills" element={<Navigate to="/#skills" replace />} />
                    <Route path="/projects" element={<Navigate to="/#work" replace />} />
                    <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                    <Route path="/activity" element={<Navigate to="/#journey" replace />} />
                    <Route path="/credentials" element={<Navigate to="/#journey" replace />} />
                    <Route path="/verify" element={<VerifyPage />} />
                    <Route path="/verify/:code" element={<VerifyPage />} />
                    {!staticDemo && <Route path="/admin" element={<AdminPage />} />}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
              </AiIntroProvider>
            </BrowserRouter>
          </PortfolioProvider>
        </I18nProvider>
      </CursorProvider>
    </ThemeProvider>
  );
}

export default App;
