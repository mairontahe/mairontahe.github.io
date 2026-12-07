import { useEffect, useState } from 'react';
import { sections, site } from '../../content/site';
import { useActiveSection } from '../../lib/navigation/useActiveSection';
import { MiniCube } from './MiniCube';
import styles from './SectionNav.module.css';

const sectionIds = sections.map((section) => section.id);

/** Fixed header with numbered links to each section; a full-screen menu on narrow screens. */
export function SectionNav() {
  const active = useActiveSection(sectionIds);
  const [menuOpen, setMenuOpen] = useState(false);
  const [spins, setSpins] = useState(0);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  return (
    <header className={styles.header} data-menu-open={menuOpen}>
      <a
        className={styles.mark}
        href="#top"
        onClick={() => {
          setMenuOpen(false);
          setSpins((count) => count + 1);
        }}
      >
        <MiniCube spins={spins} />
        <span>
          {site.name.first} {site.name.last}
        </span>
      </a>
      <button
        className={styles.menuButton}
        type="button"
        aria-expanded={menuOpen}
        aria-controls="section-menu"
        onClick={() => setMenuOpen((open) => !open)}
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
                  onClick={() => setMenuOpen(false)}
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
