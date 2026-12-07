import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { Wave } from '../../components/decor/Decor';
import { ArrowUpRight } from '../../components/icons/Icons';
import { Reveal } from '../../components/reveal/Reveal';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site } from '../../content/site';
import styles from './Contact.module.css';

/** Closing call to action that links to the main point of contact. */
export function Contact() {
  const { contact } = site;
  const address = contact.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <SectionLabel index={4} label="Contact" />
      <Reveal as="h2" className={styles.heading}>
        <span id="contact-title">{contact.heading}</span>
      </Reveal>
      <Wave className={styles.wave} />
      <Reveal className={styles.actions} delay={0.15}>
        <a className={styles.button} href={contact.url} target="_blank" rel="noreferrer">
          <span>{contact.action}</span>
          <ArrowUpRight />
          <span className="visually-hidden">(opens in a new tab)</span>
        </a>
        <span className={styles.address}>{address}</span>
        <CubeAnchor className={styles.slot} name="contact" />
      </Reveal>
    </section>
  );
}
