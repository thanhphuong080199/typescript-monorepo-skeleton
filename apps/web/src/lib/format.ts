import type { Employment } from '@org/contracts';

export const EMPLOYMENT_LABELS: Record<Employment, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

export function formatSalary(
  min?: number | null,
  max?: number | null,
): string | null {
  if (min == null && max == null) return null;
  const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  return fmt((min ?? max) as number);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
