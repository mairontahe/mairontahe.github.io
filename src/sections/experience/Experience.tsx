import { CubeAnchor } from '../../components/cube/CubeAnchor';
import { Marquee } from '../../components/marquee/Marquee';
import { Reveal } from '../../components/reveal/Reveal';
import { SectionHeading } from '../../components/section-heading/SectionHeading';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site } from '../../content/site';
import styles from './Experience.module.css';
import { RoleItem } from './RoleItem';

/** Work history as a list of large rows that open to show more about each role. */
export function Experience() {
  return (
    <section className={styles.experience} id="experience" aria-labelledby="experience-title">
      <div className={styles.inner}>
        <SectionLabel index={3} label="Experience" />
        <SectionHeading id="experience-title" title="Experience" count={site.experience.length}>
          <CubeAnchor className={styles.slot} name="experience" />
        </SectionHeading>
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
            <RoleItem role={role} index={index} />
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
