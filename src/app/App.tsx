import { Component, type ErrorInfo, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { router } from './router';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/** Last line of defence: keeps a render error from blanking the whole app. */
class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[cafeloop] Unhandled render error', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-background px-5 py-16">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-soft)]">
            <p className="eyebrow">Something went wrong</p>
            <h1 className="display mt-3 text-2xl tracking-tight">The page hit an unexpected error.</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your data is safe. Reload to try again — if it keeps happening, share the message below with support.
            </p>
            <pre className="scrollbar-thin mt-4 max-h-32 overflow-auto rounded-lg bg-secondary p-3 text-left font-mono text-[11px] text-muted-foreground">
              {this.state.error.message}
            </pre>
            <div className="mt-6 flex justify-center gap-2">
              <Button variant="outline" onClick={() => this.setState({ error: null })}>
                Try again
              </Button>
              <Button onClick={() => window.location.reload()}>Reload app</Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <RouterProvider router={router} />
            <Toaster
              position="top-right"
              closeButton
              toastOptions={{
                style: {
                  borderRadius: '14px',
                  border: '1px solid var(--border)',
                  background: 'var(--card)',
                  color: 'var(--card-foreground)',
                  fontFamily: 'var(--font-sans)',
                },
              }}
            />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
