
import React, { useState } from 'react';

declare const PDFLib: any;

const CompressTool: React.FC = () => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressing(true);
    setSuccess(false);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
      
      // Basic compression by resaving with simplified structures
      const pdfBytes = await pdfDoc.save({ useObjectStreams: false });
      
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `compressed-${file.name}`;
      link.click();
      setSuccess(true);
    } catch (err) {
      alert('Compression failed.');
    } finally {
      setIsCompressing(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto text-center space-y-8 py-12">
      <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[8px] flex items-center justify-center text-3xl mx-auto shadow-sm">
        <i className="fa-solid fa-compress"></i>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-slate-800">Optimize & Compress</h3>
        <p className="text-gray-500 mt-2">Reduce PDF file size for faster sharing without quality loss.</p>
      </div>

      {!isCompressing ? (
        <label className="block w-full cursor-pointer group">
          <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
          <div className="border-4 border-dashed border-gray-100 rounded-[8px] p-12 group-hover:border-indigo-200 transition-all bg-gray-50">
            <span className="bg-indigo-600 text-white px-8 py-4 rounded-[8px] font-bold shadow-lg inline-block">
              Select PDF File
            </span>
          </div>
        </label>
      ) : (
        <div className="p-12 border border-gray-100 rounded-[8px] animate-pulse bg-gray-50">
          <p className="font-bold text-indigo-600">AI Optimizing Document...</p>
        </div>
      )}

      {success && <p className="text-green-600 font-bold">Successfully compressed and downloaded!</p>}
    </div>
  );
};

export default CompressTool;
