import styles from './SectionLabel.module.css';

type SectionLabelProps = {
  index: number;
  label: string;
  inverse?: boolean;
};

/** Numbered eyebrow that opens each section, such as "01 About". */
export function SectionLabel({ index, label, inverse = false }: SectionLabelProps) {
  return (
    <p className={styles.label} data-inverse={inverse}>
      <span className={styles.index}>{String(index).padStart(2, '0')}.</span>
      <span>{label}</span>
      <span className={styles.rule} aria-hidden="true" />
    </p>
  );
}
