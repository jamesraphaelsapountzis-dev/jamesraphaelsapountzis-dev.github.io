"use client";

import dynamic from "next/dynamic";
import type { ToasterProps } from "sonner";

import { useToastsWanted } from "@/lib/toast";

const Toaster = dynamic(() => import("./sonner").then((m) => m.Toaster), { ssr: false });

/** The toaster, rendered only once the page asks for toasts (see src/lib/toast.ts). */
export function LazyToaster(props: ToasterProps) {
  return useToastsWanted() ? <Toaster {...props} /> : null;
}
