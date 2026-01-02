
import React, { useState, useRef } from 'react';

declare const Tesseract: any;

const OCRTool: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const processOCR = async () => {
    if (!image) return;
    setLoading(true);
    setText('');
    try {
      const { data: { text } } = await Tesseract.recognize(image, 'eng', {
        logger: (m: any) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      setText(text);
    } catch (err) {
      console.error(err);
      alert('OCR Failed. Please try another image.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    alert('Text copied!');
  };

  return (
    <div className="space-y-8">
      {!image ? (
        <div className="border-4 border-dashed border-gray-100 rounded-[2rem] p-16 text-center hover:border-indigo-200 transition-colors cursor-pointer group">
          <input
            type="file"
            className="hidden"
            id="ocr-upload"
            accept="image/*"
            onChange={handleFile}
          />
          <label htmlFor="ocr-upload" className="cursor-pointer block">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center text-3xl mx-auto mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <i className="fa-solid fa-cloud-arrow-up"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-800">Select Image to Extract</h3>
            <p className="text-gray-400 mt-2">Supports JPG, PNG, WEBP (Max 20MB)</p>
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400">Source Image</h4>
            <div className="rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
              <img src={image} alt="Source" className="w-full h-auto max-h-[500px] object-contain" />
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setImage(null)}
                className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50"
              >
                Change Image
              </button>
              <button 
                onClick={processOCR}
                disabled={loading}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? `Extracting (${progress}%)` : 'Start AI Extraction'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400">Extracted Text</h4>
              {text && (
                <button onClick={copyToClipboard} className="text-indigo-600 font-bold text-sm">
                  <i className="fa-solid fa-copy mr-1"></i> Copy
                </button>
              )}
            </div>
            <div className="bg-slate-900 rounded-2xl p-6 text-indigo-100 font-mono text-sm h-[400px] overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                  </div>
                  <p className="animate-pulse">Analyzing characters locally...</p>
                </div>
              ) : text || "Click 'Start AI Extraction' to process the image..."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OCRTool;
