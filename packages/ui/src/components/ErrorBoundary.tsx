import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState, type ErrorStateProps } from './ErrorState.js';

export interface ErrorBoundaryFallbackProps {
  readonly error: unknown;
  /** Clears the error and renders the children again. */
  readonly reset: () => void;
}

export interface ErrorBoundaryProps {
  /** The content to protect. */
  readonly children: ReactNode;
  /**
   * What to show after a render error. Defaults to `ErrorState` with a "Try again"
   * button that resets the boundary. A function gets the error and `reset`.
   */
  readonly fallback?: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
  /** Props for the default `ErrorState` fallback, such as `title` or `headingLevel`. */
  readonly fallbackProps?: Omit<ErrorStateProps, 'onRetry'>;
  /** Report the error, for example to your logging service. */
  readonly onError?: (error: unknown, info: ErrorInfo) => void;
  /** Called after `reset`, so the app can clear whatever caused the error. */
  readonly onReset?: () => void;
  /** When any of these values changes, a shown error resets by itself (e.g. the route). */
  readonly resetKeys?: readonly unknown[];
}

interface State {
  readonly error: unknown;
  readonly hasError: boolean;
}

const changed = (a: readonly unknown[] = [], b: readonly unknown[] = []) =>
  a.length !== b.length || a.some((value, index) => !Object.is(value, b[index]));

/**
 * Catches render errors below it and shows `ErrorState` (or your fallback) instead
 * of a blank screen. Errors in event handlers and async code are not caught by React
 * boundaries; handle those where they happen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  static displayName = 'ErrorBoundary';

  override state: State = { error: null, hasError: false };

  static getDerivedStateFromError(error: unknown): State {
    return { error, hasError: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  override componentDidUpdate(previous: ErrorBoundaryProps, previousState: State): void {
    // Only reset an error that was already showing. If the keys changed in the same
    // update that threw, resetting would hide the new error and render the broken
    // children again.
    if (
      previousState.hasError &&
      this.state.hasError &&
      changed(previous.resetKeys, this.props.resetKeys)
    )
      this.reset();
  }

  reset = (): void => {
    this.setState({ error: null, hasError: false });
    this.props.onReset?.();
  };

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    const { fallback, fallbackProps } = this.props;
    if (typeof fallback === 'function')
      return fallback({ error: this.state.error, reset: this.reset });
    if (fallback !== undefined) return fallback;
    return <ErrorState {...fallbackProps} onRetry={this.reset} />;
  }
}
