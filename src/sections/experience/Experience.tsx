import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { ArrowUpRight } from '../../components/icons/Icons';
import { Marquee } from '../../components/marquee/Marquee';
import { Reveal } from '../../components/reveal/Reveal';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site, type Role } from '../../content/site';
import styles from './Experience.module.css';

function RoleContent({ role, index }: { role: Role; index: number }) {
  return (
    <>
      <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
      <span className={styles.main}>
        <span className={styles.title}>{role.title}</span>
        {role.summary ? <span className={styles.summary}>{role.summary}</span> : null}
      </span>
      <span className={styles.credits}>
        <span className={styles.company}>{role.company}</span>
        <span className={styles.meta}>{role.duration}</span>
        {role.location ? <span className={styles.meta}>{role.location}</span> : null}
      </span>
      <span className={styles.period}>{role.period}</span>
      {role.url ? (
        <>
          <span className={styles.arrow}>
            <ArrowUpRight />
          </span>
          <span className="visually-hidden">(opens {role.company} in a new tab)</span>
        </>
      ) : (
        <span className={styles.arrowSpace} aria-hidden="true" />
      )}
    </>
  );
}

/** Work history as a list of large rows; roles with a company website link to it. */
export function Experience() {
  return (
    <section className={styles.experience} id="experience" aria-labelledby="experience-title">
      <div className={styles.inner}>
        <SectionLabel index={3} label="Experience" />
        <div className={styles.heading}>
          <Reveal as="h2" className={styles.headingTitle} variant="mask">
            <span id="experience-title">Experience</span>
          </Reveal>
          <span className={styles.count}>({String(site.experience.length).padStart(2, '0')})</span>
          <CubeAnchor className={styles.slot} name="experience" />
        </div>
      </div>
      <Marquee items={site.skills} />
      <ol className={styles.list}>
        {site.experience.map((role, index) => (
          <Reveal
            as="li"
            className={styles.item}
            delay={Math.min(index, 4) * 0.06}
            key={`${role.company}-${role.title}`}
          >
            {role.url ? (
              <a className={styles.row} href={role.url} target="_blank" rel="noreferrer">
                <RoleContent role={role} index={index} />
              </a>
            ) : (
              <div className={styles.row}>
                <RoleContent role={role} index={index} />
              </div>
            )}
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
