import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 30,
            fontFamily: "Arial",
            background: "#f6f1fb",
            color: "#241632",
          }}
        >
          <div>
            <h1 style={{ fontSize: 30 }}>Let’s try that again.</h1>
            <p>The page could not finish loading. Refresh to retry.</p>
            <button
              style={{
                padding: "12px 20px",
                background: "#7941d6",
                color: "white",
                border: 0,
                borderRadius: 8,
                cursor: "pointer",
              }}
              onClick={() => window.location.reload()}
            >
              Reload website
            </button>
          </div>
        </div>
      );
    return this.props.children;
  }
}
