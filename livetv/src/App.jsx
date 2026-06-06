import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { TVProvider } from './context/TVContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ErrorBoundary from './components/ErrorBoundary';

const WatchPage = lazy(() => import('./pages/WatchPage'));

function LoadingScreen() {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-white/20 border-t-red-500 rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Loading…</p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-gray-400">Page not found</p>
      <a href="/" className="btn-primary">Back to Home</a>
    </div>
  );
}

function HomeWithBoundary() {
  return (
    <ErrorBoundary>
      <Home />
    </ErrorBoundary>
  );
}

function WatchPageWithBoundary() {
  return (
    <ErrorBoundary>
      <WatchPage />
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <TVProvider>
      <div className="h-screen flex flex-col bg-[#0f0f0f] text-gray-100 overflow-hidden">
        <Navbar />
        <main className="flex-1 min-h-0">
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<HomeWithBoundary />} />
              <Route path="/watch/:id" element={<WatchPageWithBoundary />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </TVProvider>
  );
}
