
import React, { useState } from 'react';

declare const PDFLib: any;

const PDFMergeTool: React.FC = () => {
  const [files, setFiles] = useState<{ id: string, data: ArrayBuffer, name: string }[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files;
    if (uploaded) {
      // Fix: Explicitly type file as File to resolve 'unknown' type error in Array.from iteration
      Array.from(uploaded).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
          setFiles(prev => [...prev, { 
            id: Math.random().toString(36), 
            data: reader.result as ArrayBuffer, 
            name: file.name 
          }]);
        };
        reader.readAsArrayBuffer(file);
      });
    }
  };

  const mergePDFs = async () => {
    if (files.length < 2) return;
    setIsMerging(true);
    try {
      const mergedPdf = await PDFLib.PDFDocument.create();
      
      for (const file of files) {
        const pdf = await PDFLib.PDFDocument.load(file.data);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page: any) => mergedPdf.addPage(page));
      }
      
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `VisionScan-Merged-${Date.now()}.pdf`;
      link.click();
    } catch (err) {
      alert('Error merging PDFs.');
      console.error(err);
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Merge PDF Files</h3>
          <p className="text-gray-400 text-sm">Combine multiple PDF documents into one.</p>
        </div>
        <div className="flex gap-4">
          <input type="file" id="pdf-merge-upload" className="hidden" multiple accept="application/pdf" onChange={handleUpload} />
          <label htmlFor="pdf-merge-upload" className="px-6 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 cursor-pointer hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm">
            <i className="fa-solid fa-file-circle-plus mr-2"></i> Add PDFs
          </label>
          <button 
            disabled={files.length < 2 || isMerging}
            onClick={mergePDFs}
            className="px-8 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-xl hover:bg-indigo-600 transition-all disabled:opacity-30"
          >
            {isMerging ? 'Merging...' : `Merge Files (${files.length})`}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {files.length === 0 ? (
          <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
            <i className="fa-solid fa-object-group text-6xl text-gray-200 mb-6"></i>
            <p className="text-gray-400 font-medium">Select at least 2 PDF files to merge.</p>
          </div>
        ) : (
          files.map((file, idx) => (
            <div key={file.id} className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-bold text-slate-800">{file.name}</div>
                  <div className="text-xs text-gray-400">PDF Document</div>
                </div>
              </div>
              <button 
                onClick={() => setFiles(prev => prev.filter(f => f.id !== file.id))}
                className="text-red-400 hover:text-red-600 p-2"
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PDFMergeTool;
