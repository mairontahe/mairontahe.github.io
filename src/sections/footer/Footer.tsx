import { Diamond } from '../../components/decor/Decor';
import { ArrowUp } from '../../components/icons/Icons';
import { copyrightYear, site } from '../../content/site';
import styles from './Footer.module.css';

/** Capability columns, the oversized name, and the closing line with LinkedIn, email and CV. */
export function Footer() {
  const { resume } = site.contact;
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        {site.capabilities.map((capability) => (
          <div className={styles.column} key={capability}>
            <Diamond className={styles.divider} />
            <p>{capability}</p>
          </div>
        ))}
      </div>
      <p className={styles.name}>
        <span className="visually-hidden">
          {site.name.first} {site.name.last}
        </span>
        <span aria-hidden="true">{site.name.first}</span>
        <span aria-hidden="true">{site.name.last}</span>
      </p>
      <div className={styles.legal}>
        <span className={styles.credits}>
          <span>Portfolio ©{copyrightYear}</span>
          {site.socials.map((social) => (
            <a
              className={styles.social}
              href={social.url}
              key={social.label}
              target="_blank"
              rel="noreferrer"
            >
              {social.label}
            </a>
          ))}
          <a className={styles.social} href={`mailto:${site.contact.email}`}>
            Email
          </a>
          {resume && (
            <a className={styles.social} href={resume.url} download>
              {resume.label}
            </a>
          )}
        </span>
        <a className={styles.top} href="#top">
          <ArrowUp />
          <span>Back to top</span>
        </a>
      </div>
    </footer>
  );
}
