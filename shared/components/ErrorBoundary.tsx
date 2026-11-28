// app/_layout.tsx
import { AppError } from '@/shared/errors/AppError';
import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import Logger from '../services/logger/Logger';
import { ErrorFallback } from './ErrorFallback';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    Logger.error(new AppError('UNKNOWN', 'Render crash', { cause: error }).toString());
  }, [error]);

  return <ErrorFallback onRetry={retry} />;
}