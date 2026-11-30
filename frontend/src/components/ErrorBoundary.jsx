import { Component } from 'react';
import { Icon } from './Icons';

export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('BABEL UI error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main id="main-content" tabIndex={-1} className="screen-center" role="alert">
        <div className="card text-center" style={{ width: '100%', maxWidth: '460px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: '0 auto 16px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--clr-danger-muted)',
              border: '1px solid var(--clr-danger)',
              color: 'var(--clr-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="xCircle" size={26} />
          </div>
          <h1 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Something went wrong</h1>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
            The archive could not be displayed. Reload to continue your expedition.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            <Icon name="rotateCcw" size={16} />
            <span>Reload BABEL</span>
          </button>
        </div>
      </main>
    );
  }
}
