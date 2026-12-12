/**
 * THE CV PDF DOWNLOAD.
 *
 * The contact card and the CV route link to the CV PDF. The PDF is
 * committed in `src/assets/cv`, and the glob below finds it at build
 * time. An empty glob means no PDF and no link, so a site built without
 * the PDF publishes no broken link.
 */
const pdfAssets = import.meta.glob<{ default: string }>('../assets/cv/*.pdf', { eager: true });

const pdfs = Object.values(pdfAssets);

export const cvDownload =
  pdfs.length > 0
    ? { href: pdfs[0].default, filename: 'Khairi-Samsudin-CV.pdf' }
    : null;
