'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { readLanguageCookie } from '@/lib/language';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isHindi, setIsHindi] = useState(false);

  useEffect(() => {
    setIsHindi(readLanguageCookie() === 'hi');
  }, []);

  useEffect(() => {
    console.error('Unexpected route error', error);
  }, [error]);

  return (
    <div className='min-h-[70vh] flex items-center justify-center bg-[var(--dp-ivory)] px-6 py-16'>
      <div className='w-full max-w-xl rounded-[18px] border border-[var(--dp-border)] bg-[var(--dp-white)] p-8 sm:p-10 text-center shadow-[var(--dp-shadow-sm)]'>
        <p className='text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--dp-berry-dark)]'>
          {isHindi ? 'कुछ गड़बड़ हो गई' : 'Something went wrong'}
        </p>
        <h1 className='mt-3 font-display text-[clamp(1.9rem,4vw,2.6rem)] font-semibold leading-[1.1] text-[var(--dp-text)]'>
          {isHindi ? 'यह पेज लोड नहीं हो सका।' : 'We could not load this page.'}
        </h1>
        <p className='mt-4 text-[15.5px] leading-[1.75] text-[var(--dp-text-secondary)]'>
          {isHindi
            ? 'वेन्यू टीम को इसकी जानकारी दे दी गई है। आप पेज फिर से लोड करें या देव पैलेस देखना जारी रखें।'
            : 'The venue team has been notified. You can retry the page or continue exploring Dev Palace.'}
        </p>
        <div className='mt-7 flex flex-wrap items-center justify-center gap-3'>
          <button
            type='button'
            onClick={reset}
            className='inline-flex items-center gap-2 rounded-[var(--dp-radius-pill)] bg-[var(--dp-berry-dark)] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[var(--dp-berry-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dp-focus)] cursor-pointer'
          >
            <RotateCcw className='h-4 w-4' aria-hidden='true' />
            {isHindi ? 'फिर से कोशिश करें' : 'Try again'}
          </button>
          <a
            href='/'
            className='inline-flex items-center gap-2 rounded-[var(--dp-radius-pill)] border border-[var(--dp-border-strong)] bg-[var(--dp-cream)] px-5 py-3 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:border-[var(--dp-gold)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dp-focus)]'
          >
            {isHindi ? 'होम पर वापस जाएँ' : 'Return to home'}
            <ArrowRight className='h-4 w-4' aria-hidden='true' />
          </a>
        </div>
      </div>
    </div>
  );
}
