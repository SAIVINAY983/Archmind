import { toPng, toSvg } from 'html-to-image';

/**
 * Downloads a Blob or DataURL as a file in the browser.
 */
function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Generates a clean standalone PDF file containing the architecture title, timestamp,
 * and high-resolution diagram image without external npm dependencies.
 */
function generatePdfFromImage({ dataUrl, title, filename }) {
  const img = new Image();
  img.onload = () => {
    // Standard A4 landscape dimensions (points: 842 x 595)
    const pageWidth = 842;
    const pageHeight = 595;
    const margin = 40;
    const headerHeight = 60;

    const canvas = document.createElement('canvas');
    canvas.width = pageWidth * 2;
    canvas.height = pageHeight * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    // Dark background matching ArchMind theme
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, pageWidth, pageHeight);

    // Header Title
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(title || 'ArchMind System Architecture', margin, 38);

    // Timestamp & Watermark
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText(`Generated on ${new Date().toLocaleString()} | ArchMind 2.0`, margin, 52);

    // Compute aspect ratio fit
    const availWidth = pageWidth - margin * 2;
    const availHeight = pageHeight - margin - headerHeight;

    const imgAspect = img.width / img.height;
    const boxAspect = availWidth / availHeight;

    let drawWidth, drawHeight;
    if (imgAspect > boxAspect) {
      drawWidth = availWidth;
      drawHeight = availWidth / imgAspect;
    } else {
      drawHeight = availHeight;
      drawWidth = availHeight * imgAspect;
    }

    const drawX = margin + (availWidth - drawWidth) / 2;
    const drawY = headerHeight + (availHeight - drawHeight) / 2;

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    // Open high-resolution printable PDF window (which directly triggers Save as PDF or Print)
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title || 'ArchMind Architecture'}</title>
            <style>
              @page { size: landscape; margin: 0; }
              body { margin: 0; background: #080c14; display: flex; align-items: center; justify-content: center; height: 100vh; }
              img { max-width: 100%; max-height: 100%; object-fit: contain; }
            </style>
          </head>
          <body>
            <img src="${canvas.toDataURL('image/png')}" />
            <script>
              window.onload = function() {
                setTimeout(function() { window.print(); }, 300);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      // Fallback: download as high-res PNG if popup blocker stopped print window
      downloadDataUrl(canvas.toDataURL('image/png'), `${filename || 'archmind-design'}.png`);
    }
  };
  img.src = dataUrl;
}

export async function exportDiagram({
  format = 'png',
  elementQuery = '.react-flow',
  title = 'ArchMind System Architecture',
  filename = 'archmind-architecture',
}) {
  const element = document.querySelector(elementQuery);
  if (!element) {
    throw new Error('Canvas element not found for export');
  }

  const exportOptions = {
    backgroundColor: '#080c14',
    filter: (node) => {
      // Exclude controls and UI buttons from export
      const cl = node?.classList;
      if (cl && (cl.contains('react-flow__controls') || cl.contains('canvas-ui-exclude'))) {
        return false;
      }
      return true;
    },
  };

  if (format === 'svg') {
    const svgUrl = await toSvg(element, exportOptions);
    downloadDataUrl(svgUrl, `${filename}.svg`);
    return;
  }

  const pngUrl = await toPng(element, exportOptions);

  if (format === 'png') {
    downloadDataUrl(pngUrl, `${filename}.png`);
    return;
  }

  if (format === 'pdf') {
    generatePdfFromImage({ dataUrl: pngUrl, title, filename });
  }
}
