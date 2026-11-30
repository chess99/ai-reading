'use client';

import { createContext, useContext } from 'react';

interface BookTocContextValue {
  isTocOpen: boolean;
  setIsTocOpen: (open: boolean) => void;
  toggleToc: () => void;
}

const BookTocContext = createContext<BookTocContextValue | null>(null);

export const BookTocProvider = BookTocContext.Provider;

export function useBookToc() {
  return useContext(BookTocContext);
}
