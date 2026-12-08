import { ArrowUpRight } from '../../components/icons/Icons';
import { Reveal } from '../../components/reveal/Reveal';
import { SectionHeading } from '../../components/section-heading/SectionHeading';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site } from '../../content/site';
import styles from './Certificates.module.css';

/** Courses and certificates; those with an online record link to it for verification. */
export function Certificates() {
  return (
    <section className={styles.certificates} id="certificates" aria-labelledby="certificates-title">
      <SectionLabel index={4} label="Certificates" />
      <SectionHeading
        id="certificates-title"
        title="Certificates"
        count={site.certificates.length}
      />
      <ol className={styles.list}>
        {site.certificates.map((certificate, index) => (
          <Reveal as="li" className={styles.row} key={certificate.title} delay={index * 0.08}>
            <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.main}>
              <span className={styles.title}>{certificate.title}</span>
              <span className={styles.details}>
                {certificate.issuer ? (
                  <span className={styles.issuer}>{certificate.issuer}</span>
                ) : null}
                <span>{certificate.period}</span>
                {certificate.credentialId ? (
                  <span>Credential ID {certificate.credentialId}</span>
                ) : null}
              </span>
            </span>
            {certificate.url ? (
              <a className={styles.verify} href={certificate.url} target="_blank" rel="noreferrer">
                <span>Verify</span>
                <ArrowUpRight />
                <span className="visually-hidden">{certificate.title} (opens in a new tab)</span>
              </a>
            ) : null}
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
