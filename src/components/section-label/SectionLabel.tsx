import { sections, type SectionId } from '../../content/site';
import styles from './SectionLabel.module.css';

type SectionLabelProps = {
  /** The section it opens; its number and label come from `sections`. */
  section: SectionId;
  inverse?: boolean;
};

/** Numbered eyebrow that opens each section, such as "01 About". */
export function SectionLabel({ section, inverse = false }: SectionLabelProps) {
  const index = sections.findIndex(({ id }) => id === section);
  return (
    <p className={styles.label} data-inverse={inverse}>
      <span className={styles.index}>{String(index).padStart(2, '0')}.</span>
      <span>{sections[index]?.label}</span>
      <span className={styles.rule} aria-hidden="true" />
    </p>
  );
}
