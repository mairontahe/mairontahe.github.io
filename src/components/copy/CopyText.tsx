import { useEffect, useRef, useState } from 'react';
import styles from './CopyText.module.css';

type CopyTextProps = {
  /** The text shown and copied, such as an address. */
  text: string;
  /** What is copied, when it differs from what is shown, such as a full URL. */
  value?: string;
};

/** Shows a piece of text; clicking it copies it to the clipboard and briefly says "Copied". */
export function CopyText({ text, value = text }: CopyTextProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <span className={styles.wrap}>
      <button className={styles.button} type="button" onClick={copy} title="Copy to clipboard">
        {text}
        <span className="visually-hidden">(copy to clipboard)</span>
      </button>
      <span className={styles.notice} role="status" data-visible={copied}>
        {copied ? 'Copied' : ''}
      </span>
    </span>
  );
}
