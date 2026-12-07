import { useEffect, useState, type MouseEvent } from 'react';
import { sections, site } from '../../content/site';
import { landingTop } from '../../lib/navigation/landing';
import { useActiveSection } from '../../lib/navigation/useActiveSection';
import { MiniCube } from './MiniCube';
import styles from './SectionNav.module.css';

const sectionIds = sections.map((section) => section.id);

/**
 * Sections may mark a row, such as About's key facts, with `data-landing-end`. On wide screens a
 * link to the section scrolls a little further when that brings the row into view.
 */
/** Distance from the top of the page, ignoring transforms such as a reveal's slide-in offset. */
function pageTop(element: HTMLElement) {
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  ) {
    top += node.offsetTop;
  }
  return top;
}

function landOnSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const section = document.getElementById(id);
  const end = section?.querySelector<HTMLElement>('[data-landing-end]');
  const label = section?.firstElementChild;
  if (
    !section ||
    !end ||
    !(label instanceof HTMLElement) ||
    window.matchMedia('(max-width: 720px)').matches
  )
    return;
  const styles = getComputedStyle(document.documentElement);
  const header = parseFloat(styles.scrollPaddingTop) || 0;
  const natural = pageTop(section) - header - parseFloat(getComputedStyle(section).scrollMarginTop);
  const top = landingTop({
    natural,
    contentTop: pageTop(label),
    endBottom: pageTop(end) + end.offsetHeight,
    viewport: window.innerHeight,
    header,
    gap: 8,
  });
  if (top === natural) return;
  event.preventDefault();
  window.history.pushState(null, '', `#${id}`);
  window.scrollTo({ top });
}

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
                  onClick={(event) => {
                    setMenuOpen(false);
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
