import React, { ComponentType, LazyExoticComponent } from 'react';

const DELAY_MS = 350;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Resilient React.lazy wrapper that retries transient dynamic import failures
 * (e.g. brief offline drop or stale chunk during rollout) before bubbling to an ErrorBoundary.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  retries = 2
): LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await importer();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await sleep(DELAY_MS * (attempt + 1));
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('Failed to load interactive module chunk.');
  });
}
