import { useEffect, useMemo, useRef, useState } from 'react';
import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { ArrowDown, PlusMinus } from '../../components/icons/Icons';
import { Reveal } from '../../components/reveal/Reveal';
import { site } from '../../content/site';
import { useFlip } from '../../lib/flip/useFlip';
import styles from './Hero.module.css';

type HeroProps = {
  /** False while the entry gate still covers the page. */
  ready: boolean;
};

/**
 * Opening screen: the owner's name beside the cube, then the two disciplines as expandable rows.
 * Opening a discipline sends the cube into its row and spreads the name across the full width.
 */
export function Hero({ ready }: HeroProps) {
  const [openRole, setOpenRole] = useState<number | null>(null);
  const expanded = openRole !== null;
  // Links back to the top (the header name, "Back to top") close any open discipline.
  useEffect(() => {
    const closeOnTopLink = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href="#top"]')) {
        setOpenRole(null);
      }
    };
    document.addEventListener('click', closeOnTopLink);
    return () => document.removeEventListener('click', closeOnTopLink);
  }, []);
  const firstRef = useRef<HTMLSpanElement>(null);
  const lastRef = useRef<HTMLSpanElement>(null);
  const rolesRef = useRef<HTMLUListElement>(null);
  // While a role is open the cube moves into it, so the name spreads across the full width.
  const flipTargets = useMemo(
    () => [{ ref: firstRef, scale: true }, { ref: lastRef, scale: true }, { ref: rolesRef }],
    [],
  );
  const captureLayout = useFlip(flipTargets, expanded);

  const toggleRole = (index: number) => {
    const next = openRole === index ? null : index;
    if ((next !== null) !== expanded) captureLayout();
    setOpenRole(next);
  };

  return (
    <section className={styles.hero} id="top" aria-labelledby="hero-title" data-expanded={expanded}>
      <div className={styles.intro}>
        <h1 className={styles.name} id="hero-title">
          <span className={styles.line} ref={firstRef}>
            <Reveal
              as="span"
              className={styles.mask}
              variant="mask"
              ready={ready}
              trigger="ready"
              delay={0.1}
            >
              {site.name.first}
            </Reveal>
          </span>
          <span className={styles.line} ref={lastRef}>
            <Reveal
              as="span"
              className={styles.mask}
              variant="mask"
              ready={ready}
              trigger="ready"
              delay={0.2}
            >
              {site.name.last}
            </Reveal>
          </span>
        </h1>
        <CubeAnchor className={styles.anchor} name="hero" />
      </div>
      <ul className={styles.roles} ref={rolesRef}>
        {site.disciplines.map((discipline, index) => {
          const open = openRole === index;
          const panelId = `role-${index}`;
          return (
            <li className={styles.role} key={discipline.title} data-open={open}>
              <button
                className={styles.toggle}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggleRole(index)}
              >
                <Reveal
                  as="span"
                  className={styles.title}
                  variant="mask"
                  ready={ready}
                  trigger="ready"
                  delay={0.35 + index * 0.12}
                >
                  {discipline.title}
                </Reveal>
                <CubeAnchor className={styles.slot} name={`role-${index}`} active={open} focus />
                <span className={styles.icon}>
                  <PlusMinus open={open} />
                </span>
              </button>
              <div
                className={styles.panel}
                id={panelId}
                role="region"
                aria-label={discipline.title}
              >
                <div className={styles.panelInner}>
                  <p className={styles.summary}>{discipline.summary}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <Reveal className={styles.footer} ready={ready} trigger="ready" delay={0.7}>
        <a className={styles.scrollCue} href="#about">
          <ArrowDown />
          <span>Scroll to explore</span>
        </a>
      </Reveal>
    </section>
  );
}
