import { useEffect, useRef, useState } from 'react';
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Empty, Zoom } from './Apps';
GlobalWorkerOptions.workerSrc = pdfWorker;

export function PdfViewer({url}: {url: string}) {
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheetContainer = useRef<HTMLDivElement>(null);
  const [sheetWidth, setSheetWidth] = useState(0);
  useEffect(() => {
    const container = sheetContainer.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setSheetWidth(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, [pdf]);
  useEffect(() => {
    let active = true;
    const loading = getDocument(url);
    loading.promise.then(doc => {if (active) setPdf(doc);}, () => {if (active) setFailed(true);});
    return () => {active = false; void loading.destroy().catch(() => {});};
  }, [url]);
  useEffect(() => {
    if (!pdf || sheetWidth <= 0) return;
    const target = canvas.current;
    let active = true;
    let cancel = () => {};
    void pdf.getPage(page).then(async sheet => {
      if (!active || !target) return;
      const fit = Math.min(1, sheetWidth / sheet.getViewport({scale: 1}).width);
      const viewport = sheet.getViewport({scale: fit * zoom / 100});
      const context = target.getContext('2d');
      if (!context) return;
      const ratio = window.devicePixelRatio || 1;
      target.width = Math.ceil(viewport.width * ratio);
      target.height = Math.ceil(viewport.height * ratio);
      target.style.width = viewport.width + 'px';
      target.style.height = viewport.height + 'px';
      const drawing = sheet.render({canvasContext: context, viewport, transform: [ratio, 0, 0, ratio, 0, 0]});
      cancel = () => drawing.cancel();
      await drawing.promise;
    }).catch(() => {if (active) setFailed(true);});
    return () => {active = false; cancel();};
  }, [page, pdf, zoom, sheetWidth]);
  if (failed) return <Empty icon="preview" title="Resume.pdf">The PDF could not be opened.</Empty>;
  if (!pdf) return <Empty icon="preview" title="Resume.pdf">Loading PDF…</Empty>;
  return <div className="pdf"><div className="toolbar"><button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button><span>{page} / {pdf.numPages}</span><button aria-label="Next page" disabled={page === pdf.numPages} onClick={() => setPage(page + 1)}>›</button><Zoom value={zoom} set={setZoom}/><a href={url} download>Download</a></div><div className="pdf-sheet" ref={sheetContainer}><canvas ref={canvas} aria-label={'Resume page ' + page}/></div></div>;
}
