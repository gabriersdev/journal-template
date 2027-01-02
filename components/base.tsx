import React from 'react';
import {Header} from '@/components/header';
import {Footer} from '@/components/footer';
import {NewsletterSection} from '@/components/newsletter';

type BaseProps = {
  children: React.ReactNode;
  hideNewsletter?: boolean;
  mainClassName?: string;
  wrapperClassName?: string;
};

export default function Base({
  children,
  hideNewsletter = false,
  mainClassName = 'container mx-auto px-4 max-w-6xl pt-16',
  wrapperClassName = 'bg-white min-h-screen text-gray-900 font-sans',
}: BaseProps) {
  return (
    <div className={wrapperClassName}>
      <Header/>
      <main className={mainClassName}>
        {children}
      </main>
      {!hideNewsletter && (
        <div className="mt-20">
          <NewsletterSection/>
        </div>
      )}
      <Footer/>
    </div>
  );
}
