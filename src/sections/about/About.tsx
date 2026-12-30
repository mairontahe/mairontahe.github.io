import { useRef } from 'react';
import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { Diamond } from '../../components/decor/Decor';
import { Emphasis } from '../../components/emphasis/Emphasis';
import { IconLink } from '../../components/icon-link/IconLink';
import { Download } from '../../components/icons/Icons';
import { Reveal } from '../../components/reveal/Reveal';
import { Scrollbar } from '../../components/scrollbar/Scrollbar';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site } from '../../content/site';
import { splitEmphasis } from '../../lib/emphasis/emphasis';
import { useParallax } from '../../lib/parallax/useParallax';
import styles from './About.module.css';

/** Short introduction beside a portrait card. */
export function About() {
  // In the one-column layout the portrait lags the scroll a little (see About.module.css).
  const photoRef = useParallax<HTMLImageElement>({
    factor: 0.12,
    media: '(max-width: 860px)',
  });
  const { resume } = site.contact;
  const bodyRef = useRef<HTMLDivElement>(null);
  const initials = `${site.name.first[0] ?? ''}${site.name.last[0] ?? ''}`;
  return (
    <section className={styles.about} id="about" aria-labelledby="about-title" tabIndex={-1}>
      <SectionLabel section="about" />
      <div className={styles.grid}>
        <div className={styles.copy}>
          <h2 className="visually-hidden" id="about-title">
            About
          </h2>
          <Reveal as="p" className={styles.lead}>
            {site.bio.lead}
          </Reveal>
          <div className={styles.bodyRow}>
            <Reveal className={styles.bodyFrame} delay={0.1}>
              <div ref={bodyRef} className={styles.body}>
                {site.bio.body.map((paragraph) => (
                  <p key={paragraph}>
                    {splitEmphasis(paragraph).map((part) =>
                      part.emphasised ? (
                        <Emphasis key={part.text}>{part.text}</Emphasis>
                      ) : (
                        part.text
                      ),
                    )}
                  </p>
                ))}
              </div>
              <Scrollbar target={bodyRef} />
            </Reveal>
            <CubeAnchor className={styles.slot} name="about" />
          </div>
          <Reveal className={styles.details} delay={0.15} landingEnd>
            <div>
              <p className={styles.term}>Based in</p>
              <p>{site.location}</p>
            </div>
            {[site.focus.main, site.focus.familiar].map((group) => (
              <div key={group.label}>
                <p className={styles.term}>{group.label}</p>
                <p>{group.areas.join(', ')}</p>
              </div>
            ))}
            {resume && (
              <IconLink href={resume.url} label={resume.label} icon={<Download />} download />
            )}
          </Reveal>
        </div>
        <Reveal as="figure" className={styles.card} delay={0.2}>
          {site.portrait ? (
            <img
              ref={photoRef}
              className={styles.photo}
              src={site.portrait}
              alt={`Portrait of ${site.name.first} ${site.name.last}`}
              width={1000}
              height={1250}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className={styles.monogram} aria-hidden="true">
              {initials}
            </div>
          )}
          <figcaption className={styles.caption}>
            <span>
              {site.name.first} {site.name.last}
            </span>
            <span className={styles.trail} aria-hidden="true">
              <Diamond />
              <Diamond />
              <Diamond />
            </span>
          </figcaption>
        </Reveal>
        <CubeAnchor className={styles.sideSlot} name="about" />
      </div>
    </section>
  );
}
