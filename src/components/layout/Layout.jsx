import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import CookieBanner from '@/components/common/CookieBanner';

export default function Layout({ children, searchBar, noFooter = false }) {
  return (
    <>
      <Navbar searchBar={searchBar} />
      <main className="pt-16 min-h-screen">
        {children}
      </main>
      {!noFooter && <Footer />}
      <CookieBanner />
    </>
  );
}
