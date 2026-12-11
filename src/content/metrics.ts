/**
 * THE METRIC LAYER.
 *
 * One headline number per record. Every value is copied from the master
 * profile block for that record, and the source range matches the block the
 * number was read from.
 *
 * A metric is a real number written in the source. Nothing here is rounded
 * up, derived, or invented.
 */

export interface Metric {
  /** The number, exactly as the source states it. */
  value: string;
  /** What the number counts. */
  label: string;
  /** Master profile line range the number came from. */
  source: string;
}

export const metrics: Record<string, Metric> = {
  'E-01': {
    value: '181',
    label: 'heating zones brought under live temperature monitoring',
    source: 'master profile lines 120-146',
  },
  'E-02': {
    value: '50%',
    label: 'lift in operator productivity on the pressing line',
    source: 'master profile lines 273-312',
  },
  'E-03': {
    value: '144 legacy data points',
    label: 'read from the panels without touching them',
    source: 'master profile lines 557-598',
  },
  'E-04': {
    value: '$3,900–$15,600 per month',
    label: 'of product breakage identified on the honing line',
    source: 'master profile lines 432-472',
  },
  'E-05': {
    value: '1:1 → 1:2',
    label: 'operator-to-machine coverage, a 50% headcount reduction per machine',
    source: 'master profile lines 316-351',
  },
  'E-06': {
    value: '99%',
    label: 'near elimination of scrap caused by wrong pressure settings',
    source: 'master profile lines 476-514',
  },
  'E-07': {
    value: '10–15%',
    label: 'reduction in monthly AC energy consumption',
    source: 'master profile lines 150-187',
  },
  'E-08': {
    value: '$300–$1,200',
    label: 'in scrapped material saved per caught vibration anomaly',
    source: 'master profile lines 602-635',
  },
  'E-09': {
    value: '100%',
    label: 'compliance with the quality control procedures',
    source: 'master profile lines 355-388',
  },
  'E-10': {
    value: '287',
    label: 'temperature controllers consolidated onto one Modbus network',
    source: 'master profile lines 191-227',
  },
  'E-11': {
    value: '5',
    label: 'vibration sensors added on the machine that had already failed',
    source: 'master profile lines 639-676',
  },
  'E-12': {
    value: '$50,000–$80,000 per incident',
    label: 'of revenue protected by heat curve validation',
    source: 'master profile lines 680-716',
  },
  'E-13': {
    value: '30 hours per year',
    label: 'of manual meter reading and Excel entry removed',
    source: 'master profile lines 229-267',
  },
  'E-14': {
    value: '30% → 100%',
    label: 'preventive maintenance compliance across 14 press machines',
    source: 'master profile lines 392-428',
  },
  'P-01': {
    value: 'B2B',
    label: 'the pivot that redirected the product after field testing disproved the B2C market',
    source: 'master profile lines 722-747',
  },
  'V-01': {
    value: '75%',
    label: 'cheaper than the market alternatives for the sensor prototype',
    source: 'master profile lines 796-817',
  },
  'V-02': {
    value: '45 min',
    label: 'autonomous flight time, running collection flights twice daily',
    source: 'master profile lines 821-845',
  },
  'V-03': {
    value: '50%',
    label: 'cut in operating cost against the external contractor model',
    source: 'master profile lines 899-901',
  },
  'V-04': {
    value: '4 months',
    label: 'of shrimp production cycle run with no manual intervention',
    source: 'master profile lines 758-785',
  },
  'V-05': {
    value: '4',
    label: 'automated checks that run on every change before it lands',
    source: 'master profile lines 865-893',
  },
};

/** The metric for a case, if there is one. */
export function metricFor(ref: string): Metric | undefined {
  return metrics[ref];
}
