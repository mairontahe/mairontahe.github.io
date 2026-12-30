import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { sections, site } from '../../content/site';
import { useActiveSection } from '../../lib/navigation/useActiveSection';
import { adjustedLanding, phoneQuery, useHashLanding } from '../../lib/navigation/useHashLanding';
import { MiniCube } from './MiniCube';
import styles from './SectionNav.module.css';

const sectionIds = sections.map((section) => section.id);

function landOnSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const top = adjustedLanding(id);
  if (top === undefined) return;
  event.preventDefault();
  window.history.pushState(null, '', `#${id}`);
  window.scrollTo({ top });
}

type SectionNavProps = {
  /** Whether the phone menu is open; the page behind it is inert meanwhile. */
  menuOpen: boolean;
  onMenuChange: (open: boolean) => void;
};

/** Fixed header with numbered links to each section; a full-screen menu on narrow screens. */
export function SectionNav({ menuOpen, onMenuChange }: SectionNavProps) {
  useHashLanding(sectionIds);
  const active = useActiveSection(sectionIds);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [spins, setSpins] = useState(0);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onMenuChange(false);
      menuButtonRef.current?.focus();
    };
    // Wider windows show the links in the header instead, with no menu to close.
    const phone = window.matchMedia(phoneQuery);
    const closeWhenWide = () => {
      if (!phone.matches) onMenuChange(false);
    };
    window.addEventListener('keydown', close);
    phone.addEventListener('change', closeWhenWide);
    return () => {
      window.removeEventListener('keydown', close);
      phone.removeEventListener('change', closeWhenWide);
    };
  }, [menuOpen, onMenuChange]);

  return (
    <header className={styles.header} data-menu-open={menuOpen}>
      <a
        className={styles.mark}
        href="#top"
        onClick={() => {
          onMenuChange(false);
          setSpins((count) => count + 1);
        }}
      >
        <MiniCube spins={spins} />
        <span>
          {site.name.first} {site.name.last}
        </span>
      </a>
      <button
        ref={menuButtonRef}
        className={styles.menuButton}
        type="button"
        aria-expanded={menuOpen}
        aria-controls="section-menu"
        onClick={() => onMenuChange(!menuOpen)}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>
      <nav className={styles.nav} id="section-menu" aria-label="Sections">
        <ol className={styles.list}>
          {sections.map((section, index) =>
            // The name at the top left already returns to the top, so the menu skips it.
            section.id === 'top' ? null : (
              <li key={section.id}>
                <a
                  className={styles.link}
                  href={`#${section.id}`}
                  aria-current={active === section.id ? 'location' : undefined}
                  onClick={(event) => {
                    onMenuChange(false);
                    landOnSection(event, section.id);
                  }}
                >
                  <span className={styles.index}>{String(index).padStart(2, '0')}.</span>
                  <span className={styles.text}>{section.label}</span>
                </a>
              </li>
            ),
          )}
        </ol>
      </nav>
    </header>
  );
}
