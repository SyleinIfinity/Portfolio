import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api } from './api';
import type { PortfolioPayload } from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<PortfolioPayload | null>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<PortfolioPayload | null> => {
    try {
      const res = await api.getPortfolio();
      setData(res);
      setError(null);
      return res;
    } catch (err) {
      setError((err as Error).message || 'Không thể tải dữ liệu portfolio.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <PortfolioContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
