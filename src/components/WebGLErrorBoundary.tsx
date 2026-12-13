import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Failed to initialize 3D WebGL viewport.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('COSMOS WebGL boundary caught error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="fixed inset-0 flex items-center justify-center bg-[#04060D] p-6 text-center"
        >
          <div className="cosmos-panel max-w-md rounded-xl p-6">
            <h2 className="font-display text-xl font-semibold text-slate-100">
              3D Renderer Interrupted
            </h2>
            <p className="mt-2 text-sm text-slate-300">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              Reload COSMOS
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
