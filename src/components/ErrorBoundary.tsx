import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Beklenmeyen bir hata oluştu.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="kar-view"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}
        >
          <h2 className="serif" style={{ marginBottom: 8 }}>
            Kar Işığı
          </h2>
          <p className="kar-note" style={{ maxWidth: 360 }}>
            {this.state.message}
          </p>
          <button
            type="button"
            className="kar-chip on"
            style={{ marginTop: 14 }}
            onClick={() => window.location.reload()}
          >
            Yeniden yükle
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
