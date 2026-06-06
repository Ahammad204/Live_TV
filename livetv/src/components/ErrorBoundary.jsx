import { Component } from 'react';

function AlertIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === 'function'
          ? this.props.fallback({ error: this.state.error, reset: this.handleReset })
          : this.props.fallback;
      }

      return (
        <div className="aspect-video w-full bg-[#161616] border border-red-500/30 rounded-lg flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertIcon className="w-6 h-6 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Player crashed</h3>
          <p className="text-sm text-gray-400 max-w-md">
            Something went wrong while loading this stream. Try again, or pick a different channel.
          </p>
          {this.state.error?.message && (
            <p className="text-xs text-gray-500 font-mono max-w-md break-all">
              {this.state.error.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md text-sm font-medium transition"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
