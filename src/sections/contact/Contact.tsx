import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { Wave } from '../../components/decor/Decor';
import { IconLink } from '../../components/icon-link/IconLink';
import { ArrowUpRight, Download, Mail } from '../../components/icons/Icons';
import { Reveal } from '../../components/reveal/Reveal';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site } from '../../content/site';
import styles from './Contact.module.css';

/** Closing call to action that links to the main point of contact. */
export function Contact() {
  const { contact } = site;
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <SectionLabel section="contact" />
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
        <span className={styles.addresses}>
          <IconLink href={`mailto:${contact.email}`} label={contact.email} icon={<Mail />} />
          {contact.resume && (
            <IconLink
              href={contact.resume.url}
              label={contact.resume.label}
              icon={<Download />}
              download
            />
          )}
        </span>
        <CubeAnchor className={styles.slot} name="contact" />
      </Reveal>
    </section>
  );
}
