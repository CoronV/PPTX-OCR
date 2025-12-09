import pptxgen from 'pptxgenjs';

export type AspectRatio = '16:9' | '9:16';
export type ConversionMode = 'visual' | 'editable';

interface TextItem {
    str: string;
    transform: number[]; // [scaleX, skewY, skewX, scaleY, x, y]
    width: number;
    height: number;
    fontName: string;
}

export async function convertPdfToPptx(
    file: File,
    aspectRatio: AspectRatio,
    mode: ConversionMode,
    onProgress?: (current: number, total: number) => void,
    onStatus?: (status: string) => void
): Promise<void> {
    // Dynamically import pdfjs-dist to avoid SSR issues
    const pdfjsLib = await import('pdfjs-dist');

    // Configure worker
    // Use fixed version to match package.json
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;

    const pptx = new pptxgen();

    // Define slide dimensions in inches
    let slideWidthInch = 10;
    let slideHeightInch = 5.625;

    // Set layout
    if (aspectRatio === '16:9') {
        pptx.layout = 'LAYOUT_16x9';
    } else {
        // Custom 9:16 layout
        slideWidthInch = 5.625;
        slideHeightInch = 10;
        pptx.defineLayout({ name: 'LAYOUT_9x16', width: slideWidthInch, height: slideHeightInch });
        pptx.layout = 'LAYOUT_9x16';
    }

    // Initialize OCR worker if needed
    let tesseractWorker = null;
    if (mode === 'editable') {
        onStatus?.('Initializing OCR engine (this may take a while)...');
        try {
            const { createWorker } = await import('tesseract.js');
            tesseractWorker = await createWorker('jpn+eng', 1, {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        onStatus?.(`OCR: ${Math.round(m.progress * 100)}%`);
                    } else {
                        onStatus?.(`OCR: ${m.status}`);
                    }
                }
            });
        } catch (e) {
            console.error("Failed to initialize Tesseract:", e);
            onStatus?.('Failed to initialize OCR. Proceeding with visual only.');
        }
    }

    try {
        for (let i = 1; i <= totalPages; i++) {
            onProgress?.(i, totalPages);
            onStatus?.(`Processing page ${i} of ${totalPages}...`);

            const page = await pdf.getPage(i);
            const slide = pptx.addSlide();

            // 1. Calculate layout to fit PDF page into Slide
            // Get original viewport to determine aspect ratio
            const originalViewport = page.getViewport({ scale: 1.0 });

            // Calculate scale to fit within slide dimensions (inches)
            // Note: PDF viewport is in points (1/72 inch)
            const pdfWidthInch = originalViewport.width / 72;
            const pdfHeightInch = originalViewport.height / 72;

            const scaleX = slideWidthInch / pdfWidthInch;
            const scaleY = slideHeightInch / pdfHeightInch;
            const fitScale = Math.min(scaleX, scaleY);

            const finalWidthInch = pdfWidthInch * fitScale;
            const finalHeightInch = pdfHeightInch * fitScale;

            const xInch = (slideWidthInch - finalWidthInch) / 2;
            const yInch = (slideHeightInch - finalHeightInch) / 2;

            // 2. Render PDF page to Canvas (Background Image)
            // We want high quality, so we render at a higher resolution.
            // Let's aim for a width of ~2000 pixels for good quality.
            const targetPixelWidth = 2000;
            const renderScale = targetPixelWidth / originalViewport.width;

            const viewport = page.getViewport({ scale: renderScale });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
                console.error('Failed to get canvas context');
                continue;
            }

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({
                canvasContext: context,
                viewport: viewport,
            }).promise;

            // 3. Add image to slide
            const imgData = canvas.toDataURL('image/png');

            slide.addImage({
                data: imgData,
                x: xInch,
                y: yInch,
                w: finalWidthInch,
                h: finalHeightInch,
            });

            // 4. Extract and Overlay Text (If in Editable Mode)
            if (mode === 'editable' && tesseractWorker) {
                try {
                    onStatus?.(`Recognizing text on page ${i}...`);

                    const result = await tesseractWorker.recognize(canvas);
                    const words = (result.data as any).words;

                    for (const word of words) {
                        const bbox = word.bbox; // { x0, y0, x1, y1 }

                        // bbox coordinates are in pixels relative to the canvas
                        const scalePixelToInchX = finalWidthInch / canvas.width;
                        const scalePixelToInchY = finalHeightInch / canvas.height;

                        const wordXInch = xInch + (bbox.x0 * scalePixelToInchX);
                        const wordYInch = yInch + (bbox.y0 * scalePixelToInchY);
                        const wordWInch = (bbox.x1 - bbox.x0) * scalePixelToInchX;
                        const wordHInch = (bbox.y1 - bbox.y0) * scalePixelToInchY;

                        // Font size approximation
                        const fontSize = wordHInch * 72 * 0.8;

                        slide.addText(word.text, {
                            x: wordXInch,
                            y: wordYInch,
                            w: wordWInch + 0.05,
                            h: wordHInch,
                            fontSize: fontSize,
                            color: '000000',
                            fill: { color: 'FFFFFF' },
                        });
                    }

                } catch (e) {
                    console.error(`Error extracting text for page ${i}:`, e);
                    onStatus?.(`Error recognizing text on page ${i}. Skipping.`);
                }
            }

            // Clean up canvas
            canvas.width = 0;
            canvas.height = 0;
        }
    } finally {
        if (tesseractWorker) {
            await tesseractWorker.terminate();
        }
    }

    onStatus?.('Generating PowerPoint file...');
    await pptx.writeFile({ fileName: `converted_${aspectRatio.replace(':', '-')}_${mode}.pptx` });
}
