/**
 * THE IMAGE MANIFEST.
 *
 * Every entry names the real photo and what it actually shows. A photo is
 * never presented as a picture of one specific project when it shows a
 * production line or a dashboard instead. Captions carry that distinction.
 *
 * The images are the ones the repository already holds. There is no stock
 * photography and no generated placeholder art.
 */
import aquacultureHead from '../assets/images/aquaculture-sensor-head.jpg';
import dashboardAC from '../assets/images/web_AC.jpg';
import dashboardFiring from '../assets/images/web_firing.jpg';
import dashboardPress from '../assets/images/web_press.jpg';
import droneDocking from '../assets/images/drone-docking-station.jpg';
import energyEyeInstall from '../assets/images/energy-eye-install.jpg';
import jacePanel from '../assets/images/jace_panel.jpg';
import laundryFront from '../assets/images/laundry-shop-front.jpg';
/**
 * The portrait is cut out of profile.jpg, the source photograph, and the
 * cut-out is committed. scripts/cut-portrait.py makes it again when the
 * source changes.
 */
import portrait from '../assets/images/portrait-cutout.png';

export interface Photo {
  /** The imported asset. Astro optimizes it when it goes through <Image>. */
  asset: ImageMetadata;
  /** What the photo actually shows. Never a guess. */
  alt: string;
  /** Short label for the image itself. */
  caption: string;
}

export const photos = {
  portrait: {
    asset: portrait,
    alt: 'Portrait of Muhammad Khairi bin Samsudin.',
    caption: 'Muhammad Khairi bin Samsudin',
  },
  jacePanel: {
    asset: jacePanel,
    alt: 'A JACE controller panel mounted in an industrial electrical cabinet.',
    caption: 'JACE controller in the Plant 5 electrical cabinet',
  },
  dashboardPress: {
    asset: dashboardPress,
    alt: 'Niagara dashboard showing automated production data for the pressing line.',
    caption: 'Pressing line production dashboard in Niagara',
  },
  dashboardFiring: {
    asset: dashboardFiring,
    alt: 'Niagara dashboard showing firing line machine status and temperature data.',
    caption: 'Firing line status dashboard in Niagara',
  },
  dashboardAC: {
    asset: dashboardAC,
    alt: 'Niagara dashboard showing air conditioning energy consumption for factory units.',
    caption: 'Factory AC energy dashboard in Niagara',
  },
  energyEyeInstall: {
    asset: energyEyeInstall,
    alt: 'An Energy Eye sensor node installed on a live utility meter.',
    caption: 'Energy Eye node installed on a utility meter',
  },
  droneDocking: {
    asset: droneDocking,
    alt: 'A solar powered docking station that charges and receives data from the drone.',
    caption: 'Solar docking station with contact charging',
  },
  aquacultureHead: {
    asset: aquacultureHead,
    alt: 'The head of a low cost aquaculture water quality sensor with its cable and mount.',
    caption: 'The water quality sensor head',
  },
  laundryFront: {
    asset: laundryFront,
    alt: 'The shop front of the SK3 Kyodai self-service laundry.',
    caption: 'SK3 Kyodai laundry, shop front',
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;
