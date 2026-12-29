"use client";

import { createContext, useContext } from "react";
import type { Catalog } from "@/lib/exams";

const Context = createContext<Catalog>({ categories: [], exams: [], subjects: [] });

/** Gives the exams of the website to the parts of a page that run in the browser. */
export function CatalogProvider({ value, children }: { value: Catalog; children: React.ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

export const useCatalog = () => useContext(Context);
