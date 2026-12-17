"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

// shadcn/ui's Sonner wrapper, without next-themes: the site follows the system theme.
const Toaster = (props: ToasterProps) => {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
