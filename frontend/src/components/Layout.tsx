import React from 'react';
import Navigation from './Navigation';
import Breadcrumb from './Breadcrumb';

interface LayoutProps {
  children: React.ReactNode;
  showBreadcrumb?: boolean;
}

export function Layout({ children, showBreadcrumb = true }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="lg:pl-64">
        {showBreadcrumb && (
          <div className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4">
            <Breadcrumb />
          </div>
        )}
        <div className={showBreadcrumb ? '' : ''}>{children}</div>
      </main>
    </div>
  );
}

export default Layout;
