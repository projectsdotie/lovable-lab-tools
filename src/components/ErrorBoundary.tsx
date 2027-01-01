import React from "react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Global error boundary to prevent unhandled runtime crashes. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Unhandled application error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          id="main-content"
          className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center"
        >
          <h1 className="text-2xl font-semibold mb-2">Something went wrong</h1>
          <p className="text-sm text-muted-foreground mb-6 max-w-md">
            An unexpected error occurred. Reload the page to restore your workspace.
          </p>
          <Button onClick={() => window.location.reload()}>Reload page</Button>
        </main>
      );
    }

    return this.props.children;
  }
}
