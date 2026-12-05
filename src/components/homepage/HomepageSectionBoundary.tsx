"use client";

import {
  Component,
  type ReactNode,
} from "react";

interface HomepageSectionBoundaryProps {
  children: ReactNode;

  sectionId: number;

  sectionType: string;

  preview?: boolean;
}

interface HomepageSectionBoundaryState {
  hasError: boolean;
}

export default class HomepageSectionBoundary
  extends Component<
    HomepageSectionBoundaryProps,
    HomepageSectionBoundaryState
  > {
  state: HomepageSectionBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError():
    HomepageSectionBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(
  ) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[Homepage] Section rendering failed",
        {
          sectionId: this.props.sectionId,

          sectionType: this.props.sectionType,
        },
      );
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (!this.props.preview) {
      return null;
    }

    return (
      <div
        role="alert"
        className="my-4 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-800"
      >

        <p className="font-semibold">
          Section rendering failed
        </p>

        <p className="mt-2">
          Section ID: {this.props.sectionId}
        </p>

        <p className="mt-1">
          Section Type: {this.props.sectionType}
        </p>

        <button
          type="button"
          onClick={() =>
            window.location.reload()
          }
          className="mt-4 rounded-md border border-red-300 px-4 py-2 font-medium hover:bg-red-100"
        >
          Reload Preview
        </button>

      </div>
    );
  }
}