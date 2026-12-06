import React, { useEffect, useState } from 'react';

/** Efecto máquina de escribir, letra por letra. */
export default function TypewriterText({ text, delay = 0, reduced, onDone }) {
  const [n, setN] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) {
      setN(text.length);
      onDone?.();
      return undefined;
    }
    setN(0);
    let i = 0;
    let iv = null;
    const t = setTimeout(() => {
      iv = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) {
          clearInterval(iv);
          onDone?.();
        }
      }, 30);
    }, delay);
    return () => {
      clearTimeout(t);
      if (iv) clearInterval(iv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, delay, reduced]);

  return (
    <>
      {text.slice(0, n)}
      <span
        className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-white/70 align-[-2px]"
        style={{ opacity: n < text.length ? 1 : 0 }}
      />
    </>
  );
}
