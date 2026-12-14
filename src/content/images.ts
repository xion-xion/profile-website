/**
 * THE IMAGE MANIFEST.
 *
 * Every entry names the real photo and what it actually shows. A photo is
 * never presented as a picture of one specific project when it shows a
 * production line or a dashboard instead. The alt text carries that
 * distinction.
 *
 * The images are the ones the repository already holds. There is no stock
 * photography and no generated placeholder art.
 *
 * The docking station picture was scanned from a print and carried a white
 * border around it. It was trimmed once, and the source now holds only
 * the picture.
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
 * The portrait is the source photograph. The hero shows it whole, cropped
 * to a circle, so the background of the picture is part of the picture.
 */
import portrait from '../assets/images/profile.jpg';

export interface Photo {
  /** The imported asset. Astro optimizes it when it goes through <Image>. */
  asset: ImageMetadata;
  /** What the photo actually shows. Never a guess. */
  alt: string;
  /**
   * The shape of the frame the picture sits in, as width over height. The
   * build crops the photograph to this shape, so the browser never has to
   * enlarge a picture to fill its frame.
   *
   * A frame that carries the picture's own shape keeps every pixel of it,
   * so the picture can be shown whole and sized to fit.
   */
  frame: { width: number; height: number };
}

export const photos = {
  portrait: {
    asset: portrait,
    alt: 'Portrait of Muhammad Khairi bin Samsudin.',
    frame: { width: 1, height: 1 },
  },
  jacePanel: {
    asset: jacePanel,
    alt: 'A JACE controller panel mounted in an industrial electrical cabinet.',
    frame: { width: 4, height: 5 },
  },
  dashboardPress: {
    asset: dashboardPress,
    alt: 'Niagara dashboard showing automated production data for the pressing line.',
    frame: { width: 4, height: 3 },
  },
  dashboardFiring: {
    asset: dashboardFiring,
    alt: 'Niagara dashboard showing firing line machine status and temperature data.',
    frame: { width: 4, height: 3 },
  },
  dashboardAC: {
    asset: dashboardAC,
    alt: 'Niagara dashboard showing air conditioning energy consumption for factory units.',
    frame: { width: 795, height: 457 },
  },
  energyEyeInstall: {
    asset: energyEyeInstall,
    alt: 'An Energy Eye sensor node installed on a live utility meter.',
    frame: { width: 4, height: 3 },
  },
  droneDocking: {
    asset: droneDocking,
    alt: 'A solar powered docking station that charges and receives data from the drone.',
    frame: { width: 671, height: 394 },
  },
  aquacultureHead: {
    asset: aquacultureHead,
    alt: 'The head of a low cost aquaculture water quality sensor with its cable and mount.',
    frame: { width: 3, height: 4 },
  },
  laundryFront: {
    asset: laundryFront,
    alt: 'The shop front of the SK3 Kyodai self-service laundry.',
    frame: { width: 4, height: 3 },
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;
