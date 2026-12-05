"use client";

import { Toaster } from "sonner";

export default function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      richColors
      closeButton
      duration={3500}
      visibleToasts={3}
      theme="light"
      toastOptions={{
        style: {
          fontFamily:
            "Arial, Helvetica, sans-serif",
        },
      }}
    />
  );
}