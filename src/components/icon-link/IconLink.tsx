import type { ReactNode } from 'react';
import styles from './IconLink.module.css';

type IconLinkProps = {
  href: string;
  /** The link's text. */
  label: string;
  icon: ReactNode;
  /** Saves the file instead of opening it. */
  download?: boolean;
};

/** A small underlined text link followed by an icon, such as the email or the CV download. */
export function IconLink({ href, label, icon, download }: IconLinkProps) {
  return (
    <a className={styles.link} href={href} download={download}>
      <span>{label}</span>
      {icon}
    </a>
  );
}
