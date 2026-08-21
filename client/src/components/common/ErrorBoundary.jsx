import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * Top-level safety net. Without this, any uncaught render error unmounts
 * the entire React tree and leaves a blank white page with no way to
 * recover short of knowing to hit refresh.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-navy-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-xl2 shadow-card max-w-md w-full p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-display font-bold text-xl text-navy-900">Something went wrong</h1>
          <p className="text-sm text-navy-500 mt-2">
            This page hit an unexpected error. Reloading usually fixes it — if it keeps
            happening, please let us know what you were doing right before this.
          </p>
          <button
            onClick={this.handleReload}
            className="btn-primary w-full justify-center !shadow-none mt-6 !py-2.5"
          >
            <RotateCcw className="w-4 h-4" /> Reload Page
          </button>
          {import.meta.env.DEV && this.state.error && (
            <pre className="mt-5 text-left text-[10px] text-red-500 bg-red-50 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          )}
        </div>
      </div>
    );
  }
}
