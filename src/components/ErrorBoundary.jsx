import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Portfolio UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container main-content">
          <div className="card stack-md" style={{ maxWidth: '520px', margin: '3rem auto', textAlign: 'center' }}>
            <h2 className="section-title" style={{ justifyContent: 'center' }}>
              Something went wrong loading this view
            </h2>
            <p className="text-secondary" style={{ fontSize: '0.92rem' }}>
              A fresh version of the site may have just been deployed. Reloading will restore everything cleanly.
            </p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn btn-primary"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
