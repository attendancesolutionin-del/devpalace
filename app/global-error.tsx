'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled application error', error);
  }, [error]);

  return (
    <html lang='en-IN'>
      <body style={{ margin: 0, background: '#FAF8F5', color: '#252326' }}>
        <main className='min-h-screen flex items-center justify-center px-6 py-16'>
          <div className='w-full max-w-xl rounded-[18px] border border-[#E8E0DA] bg-white p-8 sm:p-10 text-center'>
            <p className='text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A173D]'>
              DEV PALACE
            </p>
            <h1 className='mt-3 text-[2rem] font-semibold leading-[1.15]'>A temporary error occurred.</h1>
            <p className='mt-4 text-[15.5px] leading-[1.75] text-[#514A4D]'>
              Please retry, or call the venue team directly to confirm your celebration date.
            </p>
            <button
              type='button'
              onClick={reset}
              className='mt-7 inline-flex items-center rounded-full bg-[#7A173D] px-5 py-3 text-[14px] font-semibold text-white cursor-pointer'
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
