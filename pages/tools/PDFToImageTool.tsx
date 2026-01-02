
import React, { useState } from 'react';

declare const pdfjsLib: any;
declare const JSZip: any;

const PDFToImageTool: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const zip = new JSZip();

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;
        const dataUrl = canvas.toDataURL('image/png').split(',')[1];
        zip.file(`page-${i}.png`, dataUrl, { base64: true });
        setProgress(Math.round((i / pdf.numPages) * 100));
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `pdf-export-${Date.now()}.zip`;
      link.click();
    } catch (err) {
      alert('Conversion failed.');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  return (
    <div className="max-w-xl mx-auto text-center space-y-8">
      <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[8px] flex items-center justify-center text-3xl mx-auto">
        <i className="fa-solid fa-file-image"></i>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-slate-800">PDF to Image (ZIP)</h3>
        <p className="text-gray-500 mt-2">Export every page of your PDF as high-quality PNGs in a single ZIP file.</p>
      </div>

      <label className={`block w-full ${loading ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}>
        <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
        <div className="border-4 border-dashed border-gray-100 rounded-[8px] p-12 bg-gray-50">
          <span className="bg-slate-900 text-white px-8 py-4 rounded-[8px] font-bold shadow-lg inline-block">
            {loading ? `Exporting: ${progress}%` : 'Select PDF to Convert'}
          </span>
        </div>
      </label>
    </div>
  );
};

export default PDFToImageTool;
