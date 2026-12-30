import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { sections, site } from '../../content/site';
import { useActiveSection, usePageAtTop } from '../../lib/navigation/useActiveSection';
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
  // As the browser does for its own landings, so the next Tab continues from the section.
  document.getElementById(id)?.focus({ preventScroll: true });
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
  // At the top the name skips to the content; anywhere else it leads back up.
  const skips = usePageAtTop();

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
        href={skips ? '#about' : '#top'}
        aria-label={skips ? `${site.name.first} ${site.name.last}, skip to content` : undefined}
        onClick={(event) => {
          onMenuChange(false);
          setSpins((count) => count + 1);
          if (skips) landOnSection(event, 'about');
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
              <li
                key={section.id}
                style={{ '--item-delay': `${(index * 0.07).toFixed(2)}s` } as CSSProperties}
              >
                <a
                  className={styles.link}
                  href={`#${section.id}`}
                  aria-current={active === section.id ? 'location' : undefined}
                  onClick={(event) => {
                    onMenuChange(false);
                    landOnSection(event, section.id);
                  }}
                >
                  <span className={styles.linkMask}>
                    <span className={styles.linkInner}>
                      <span className={styles.index}>{String(index).padStart(2, '0')}.</span>
                      <span className={styles.text}>{section.label}</span>
                    </span>
                  </span>
                </a>
              </li>
            ),
          )}
        </ol>
      </nav>
    </header>
  );
}
