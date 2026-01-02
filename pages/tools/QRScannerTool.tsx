
import React, { useState, useEffect } from 'react';

declare const Html5QrcodeScanner: any;

const QRScannerTool: React.FC = () => {
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', {
      fps: 10,
      qrbox: 250,
    });

    scanner.render((decodedText: string) => {
      setResult(decodedText);
      scanner.clear();
    }, (error: any) => {
      // Ignore failures
    });

    return () => {
      scanner.clear().catch((e: any) => console.error(e));
    };
  }, []);

  return (
    <div className="max-w-xl mx-auto text-center space-y-8">
      {!result ? (
        <div className="space-y-6">
          <div id="qr-reader" className="rounded-3xl overflow-hidden border-2 border-indigo-100 shadow-xl bg-slate-900"></div>
          <p className="text-gray-500 font-medium">Position the code inside the scanner frame</p>
        </div>
      ) : (
        <div className="animate-fade-in p-8 bg-indigo-50 rounded-3xl border border-indigo-100 space-y-6">
          <div className="w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center text-2xl mx-auto shadow-lg">
            <i className="fa-solid fa-check"></i>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Scan Successful!</h3>
            <div className="mt-4 p-4 bg-white rounded-xl border border-indigo-100 text-indigo-600 font-mono break-all text-sm shadow-sm">
              {result}
            </div>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => {
                const isUrl = result.startsWith('http');
                if (isUrl) window.open(result, '_blank');
                else {
                   navigator.clipboard.writeText(result);
                   alert('Text copied to clipboard!');
                }
              }}
              className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md"
            >
              {result.startsWith('http') ? 'Open URL' : 'Copy Text'}
            </button>
            <button 
              onClick={() => setResult(null)}
              className="flex-1 py-3 border border-indigo-200 text-indigo-600 rounded-xl font-bold hover:bg-white transition-all"
            >
              Scan Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScannerTool;
