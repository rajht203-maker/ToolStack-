import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Copy, Check, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  contextLabel?: string;
  resetKey?: string;
  onBackHome?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  copied: boolean;
  retryCount: number;
}

/**
 * Isolated ErrorBoundary for individual tools and lazy sub-pages.
 * Prevents a single tool/input error from crashing the global application shell.
 */
export class ToolWorkspaceErrorBoundary extends React.Component<Props, State> {
  override state: State = {
    hasError: false,
    error: null,
    copied: false,
    retryCount: 0,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, error: null, copied: false });
    }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `Isolated workspace error (${this.props.contextLabel || 'ToolStack View'}):`,
      error,
      errorInfo
    );
  }

  private handleRetry = () => {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      copied: false,
      retryCount: prev.retryCount + 1,
    }));
  };

  private handleCopyDiagnostics = async () => {
    const details = [
      `Context: ${this.props.contextLabel || 'Workspace'}`,
      `Error: ${this.state.error?.name || 'Error'}: ${this.state.error?.message || 'Unknown error'}`,
      `Path: ${typeof window !== 'undefined' ? window.location.pathname : '/'}`,
      `Time: ${new Date().toISOString()}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(details);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  public render() {
    if (this.state.hasError) {
      const isChunkError =
        this.state.error?.message?.includes('Failed to fetch dynamically imported module') ||
        this.state.error?.name === 'ChunkLoadError';

      return (
        <div className="p-6 sm:p-10 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {isChunkError
                ? 'Module update detected'
                : `${this.props.contextLabel || 'This workspace'} encountered an error`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isChunkError
                ? 'A newer version of this utility may be available or your connection briefly dropped. Retry loading this workspace or refresh the page.'
                : 'Your browser session and other ToolStack utilities remain safe. Check your input format or reset this workspace to continue.'}
            </p>
          </div>

          {this.state.error?.message && (
            <div className="max-w-lg mx-auto p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 text-left overflow-x-auto max-h-28">
              {this.state.error.message}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Workspace</span>
            </button>

            <button
              type="button"
              onClick={this.handleCopyDiagnostics}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              {this.state.copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied Info</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Error Info</span>
                </>
              )}
            </button>

            {this.props.onBackHome && (
              <button
                type="button"
                onClick={this.props.onBackHome}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    return <React.Fragment key={this.state.retryCount}>{this.props.children}</React.Fragment>;
  }
}
