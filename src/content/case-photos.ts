/**
 * THE CASE PHOTOS.
 *
 * A photo only appears on a record when it genuinely shows that work. The
 * caption says what the image actually shows, so a general production line
 * or dashboard photo is never presented as a picture of one phase.
 *
 * The mapping is shared by the landing and the detail routes, so a photo
 * can never sit beside a different record in the two places it appears.
 */
import type { PhotoKey } from './images';

export interface CasePhoto {
  /** The image to show. */
  photo: PhotoKey;
  /** What the picture shows, in words. */
  title: string;
}

export const casePhotos: Record<string, CasePhoto> = {
  'E-07': { photo: 'dashboardAC', title: 'The factory AC energy dashboard' },
  'E-12': { photo: 'dashboardFiring', title: 'The firing line status dashboard' },
  'E-14': { photo: 'dashboardPress', title: 'The pressing line production dashboard' },
  'P-01': { photo: 'energyEyeInstall', title: 'An Energy Eye node on a live utility meter' },
  'V-01': { photo: 'aquacultureHead', title: 'The water quality sensor head' },
  'V-02': { photo: 'droneDocking', title: 'The solar docking station' },
  'V-03': { photo: 'laundryFront', title: 'The laundry shop front' },
  'V-04': { photo: 'aquacultureHead', title: 'The water quality sensor head' },
};
