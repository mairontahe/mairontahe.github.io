import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { Wave } from '../../components/decor/Decor';
import { CopyText } from '../../components/copy/CopyText';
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
      <SectionLabel index={5} label="Contact" />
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
          <span className={styles.email}>
            <CopyText text={contact.email} />
            <a className={styles.mail} href={`mailto:${contact.email}`} aria-label="Send mail">
              <Mail />
              <span className={styles.tip} aria-hidden="true">
                Send mail
              </span>
            </a>
          </span>
          {contact.resume && (
            <a className={styles.resume} href={contact.resume.url} download>
              <span>{contact.resume.label}</span>
              <Download />
            </a>
          )}
        </span>
        <CubeAnchor className={styles.slot} name="contact" />
      </Reveal>
    </section>
  );
}
