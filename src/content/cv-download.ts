/**
 * THE CV PDF DOWNLOAD.
 *
 * The contact card links to the CV PDF. The link renders only when the PDF
 * asset is in the build, so a site built before the PDF exists shows no
 * broken link.
 *
 * The PDF lives in `src/assets/cv`. The glob below finds it at build
 * time, and an empty glob means no PDF and no link.
 */
const pdfAssets = import.meta.glob<{ default: string }>('../assets/cv/*.pdf', { eager: true });

const pdfs = Object.values(pdfAssets);

export const cvDownload =
  pdfs.length > 0
    ? { href: pdfs[0].default, filename: 'Khairi-Samsudin-CV.pdf' }
    : null;
