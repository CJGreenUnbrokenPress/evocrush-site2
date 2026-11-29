/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: "",
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || "An unexpected application error occurred.",
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught ErrorBoundary exception:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyMsg = this.state.errorMessage;
      if (friendlyMsg.includes("Quota exceeded")) {
        friendlyMsg =
          "Daily database free-tier quota exceeded. Quota resets tomorrow, and local play remains available.";
      } else {
        try {
          const parsed = JSON.parse(this.state.errorMessage);
          if (parsed && parsed.error) {
            friendlyMsg = `Database sync notice (${parsed.operationType} on ${parsed.path}): ${parsed.error}`;
          }
        } catch {
          // Plain text error
        }
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0B1021] text-slate-100 p-6">
          <div className="max-w-lg w-full rounded-2xl bg-[#131B33] border border-slate-700 p-6 text-center shadow-2xl">
            <h1 className="text-xl font-bold text-white">
              Something Interrupted the Lab Session
            </h1>
            <p className="text-sm text-slate-300 mt-2 break-words">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: "" });
              }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold cursor-pointer"
            >
              Return to Game
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
