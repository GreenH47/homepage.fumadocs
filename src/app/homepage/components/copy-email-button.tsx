'use client';

import { Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function CopyEmailButton({ email }: { email: string }) {
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage('Copied!');
    } catch {
      setMessage('Select and copy the email manually.');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 2500);
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Copy email address"
        onClick={copyEmail}
        className="flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-fd-accent active:bg-fd-muted"
      >
        <Copy className="size-6 md:size-8" />
      </button>
      <span
        role="status"
        className="absolute right-0 bottom-full w-max rounded-lg bg-fd-muted px-2 py-1 text-sm empty:p-0"
      >
        {message}
      </span>
    </div>
  );
}
