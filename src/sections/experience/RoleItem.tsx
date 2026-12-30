import { useState } from 'react';
import { Diamond } from '../../components/decor/Decor';
import { ArrowUpRight, PlusMinus } from '../../components/icons/Icons';
import type { Role, RoleDetails } from '../../content/site';
import styles from './RoleItem.module.css';

type RoleItemProps = {
  role: Role;
  index: number;
};

function RoleSummary({ role, index }: RoleItemProps) {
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
    </>
  );
}

function RoleDetailsPanel({ details }: { details: RoleDetails }) {
  return (
    <div className={styles.details}>
      <div className={styles.block}>
        <p className={styles.term}>Details</p>
        {details.about.map((paragraph) => (
          <p className={styles.about} key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
      <div className={styles.block}>
        <p className={styles.term}>Core competencies</p>
        <ul className={styles.tags}>
          {details.competencies.map((competency) => (
            <li className={styles.tag} key={competency}>
              {competency}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.block}>
        <p className={styles.term}>Highlights</p>
        <ul className={styles.highlights}>
          {details.highlights.map((highlight) => (
            <li className={styles.highlight} key={highlight}>
              <Diamond className={styles.bullet} />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * One role: a row that opens downwards to show more about the job, and an arrow that links to
 * the employer's website.
 */
export function RoleItem({ role, index }: RoleItemProps) {
  const [open, setOpen] = useState(false);
  const panelId = `experience-role-${index}`;
  const { details } = role;
  return (
    <div className={styles.role} data-open={open}>
      <div className={styles.row}>
        <h3 className={styles.heading}>
          {details ? (
            <button
              className={styles.toggle}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              <RoleSummary role={role} index={index} />
              <span className={styles.icon}>
                <PlusMinus open={open} />
              </span>
            </button>
          ) : (
            <span className={styles.toggle}>
              <RoleSummary role={role} index={index} />
              <span className={styles.iconSpace} aria-hidden="true" />
            </span>
          )}
        </h3>
        {role.url ? (
          <a className={styles.arrow} href={role.url} target="_blank" rel="noreferrer">
            <ArrowUpRight />
            <span className="visually-hidden">{role.company} website (opens in a new tab)</span>
          </a>
        ) : (
          <span className={styles.arrowSpace} aria-hidden="true" />
        )}
      </div>
      {details ? (
        <section className={styles.panel} id={panelId} aria-label={role.title}>
          <div className={styles.panelInner}>
            <RoleDetailsPanel details={details} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
