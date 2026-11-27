"use client";

import React from "react";
import { AppProvider } from "@/context/AppContext";
import { AcademicBanner } from "./AcademicBanner";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
        <AcademicBanner />
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <Footer />
      </div>
    </AppProvider>
  );
}
