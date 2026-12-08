import { SectionHeading } from '../../components/section-heading/SectionHeading';
import { SectionLabel } from '../../components/section-label/SectionLabel';
import { site, type Stat } from '../../content/site';
import { useCountUp } from '../../lib/motion/useCountUp';
import { useInView } from '../../lib/motion/useInView';
import styles from './Stats.module.css';

function StatItem({ stat, start }: { stat: Stat; start: boolean }) {
  const value = useCountUp(stat.value, start);
  return (
    <li className={styles.stat}>
      <p className={styles.figure}>
        <span aria-hidden="true">
          {value}
          <span className={styles.suffix}>{stat.suffix}</span>
        </span>
        <span className="visually-hidden">{`${stat.value}${stat.suffix}`}</span>
      </p>
      <span className={styles.rule} aria-hidden="true" />
      <p className={styles.label}>{stat.label}</p>
    </li>
  );
}

/** Dark panel of headline numbers that count up when scrolled into view. */
export function Stats() {
  const { ref, inView } = useInView<HTMLUListElement>(0.3);
  return (
    <section className={styles.stats} id="stats" aria-labelledby="stats-title">
      <SectionLabel index={2} label="Stats" inverse />
      <SectionHeading id="stats-title" title="Stats" inverse />
      <ul className={styles.list} ref={ref} data-visible={inView}>
        {site.stats.map((stat) => (
          <StatItem key={stat.label} stat={stat} start={inView} />
        ))}
      </ul>
    </section>
  );
}
