
import React, { useState } from 'react';

declare const PDFLib: any;
declare const pdfjsLib: any;

const ReorderTool: React.FC = () => {
  const [pages, setPages] = useState<{ id: number, data: string }[]>([]);
  const [originalFile, setOriginalFile] = useState<ArrayBuffer | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      setOriginalFile(arrayBuffer);
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      const newPages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        newPages.push({ id: i, data: canvas.toDataURL() });
      }
      setPages(newPages);
    } catch (err) {
      alert('Failed to load PDF.');
    } finally {
      setLoading(false);
    }
  };

  const removePage = (id: number) => {
    setPages(prev => prev.filter(p => p.id !== id));
  };

  const exportPDF = async () => {
    if (!originalFile) return;
    setLoading(true);
    try {
      const pdfDoc = await PDFLib.PDFDocument.load(originalFile);
      const newPdf = await PDFLib.PDFDocument.create();
      
      for (const pageObj of pages) {
        const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageObj.id - 1]);
        newPdf.addPage(copiedPage);
      }

      const pdfBytes = await newPdf.save();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([pdfBytes], { type: 'application/pdf' }));
      link.download = 'reordered-document.pdf';
      link.click();
    } catch (err) {
      alert('Export failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {!pages.length ? (
        <label className="block border-4 border-dashed border-gray-100 p-20 text-center rounded-[8px] cursor-pointer bg-gray-50">
          <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
          <i className="fa-solid fa-layer-group text-4xl text-gray-300 mb-4 block"></i>
          <span className="font-bold text-slate-800">Select PDF to Manage Pages</span>
        </label>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-gray-50 p-4 rounded-[8px] border border-gray-100">
             <div>
                <h4 className="font-bold text-slate-800">Page Manager</h4>
                <p className="text-xs text-gray-500">Remove or keep pages for your final export.</p>
             </div>
             <button onClick={exportPDF} disabled={loading} className="px-6 py-3 bg-indigo-600 text-white rounded-[8px] font-bold shadow-lg hover:bg-indigo-700 disabled:opacity-50">
               {loading ? 'Processing...' : `Save Document (${pages.length} Pages)`}
             </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
             {pages.map((page, index) => (
               <div key={page.id} className="relative group bg-white border border-gray-100 rounded-[8px] p-2">
                 <img src={page.data} className="w-full h-auto rounded-[4px]" alt={`Page ${page.id}`} />
                 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => removePage(page.id)} className="w-8 h-8 bg-red-500 text-white rounded-[8px] flex items-center justify-center shadow-lg">
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                 </div>
                 <div className="mt-2 text-[10px] font-bold text-center text-gray-400 uppercase">Original Page {page.id}</div>
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReorderTool;
