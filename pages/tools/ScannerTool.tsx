
import React, { useState, useRef, useEffect } from 'react';
import { FILTERS } from '../../constants';

const ScannerTool: React.FC = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('none');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      // Use constraints that favor portrait aspect ratios on mobile
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1080 }, 
          height: { ideal: 1920 } 
        } 
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      alert('Camera access denied. Please ensure you are on HTTPS and have given permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      // Detect real orientation to prevent landscape stretch
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        setCapturedImage(canvas.toDataURL('image/png'));
        stopCamera();
      }
    }
  };

  const applyFinalFilter = (imgData: string, filterId: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = imgData;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (ctx) {
        switch (filterId) {
          case 'bw': ctx.filter = 'grayscale(100%) contrast(150%)'; break;
          case 'grayscale': ctx.filter = 'grayscale(100%)'; break;
          case 'lighten': ctx.filter = 'brightness(120%) contrast(110%)'; break;
          case 'enhance': ctx.filter = 'contrast(130%) saturate(120%) brightness(105%)'; break;
          case 'noshadow': ctx.filter = 'contrast(1.6) brightness(1.1) saturate(0.5) sepia(0.1)'; break;
          case 'invert': ctx.filter = 'invert(100%)'; break;
          default: ctx.filter = 'none';
        }
        ctx.drawImage(img, 0, 0);
        setCapturedImage(canvas.toDataURL('image/png'));
      }
    };
  };

  return (
    <div className="flex flex-col items-center">
      {!capturedImage ? (
        <div className="relative w-full max-w-[400px] bg-black rounded-[8px] overflow-hidden aspect-[9/16] border-[0.5px] border-gray-800">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover" 
            style={{ transform: 'scaleX(1)' }}
          />
          <div className="absolute bottom-10 left-0 w-full flex justify-center items-center px-10">
            <button 
              onClick={captureFrame} 
              className="w-16 h-16 rounded-full bg-white border-4 border-gray-300 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              <div className="w-12 h-12 bg-indigo-600 rounded-full"></div>
            </button>
          </div>
          <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-[8px] text-[10px] font-black uppercase text-white tracking-widest border-[0.5px] border-white/20 whitespace-nowrap">
            Portrait AI Scanner
          </div>
        </div>
      ) : (
        <div className="w-full space-y-6 fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
            <div className="bg-gray-50 rounded-[8px] overflow-hidden border-[0.5px] border-gray-200 flex items-center justify-center min-h-[400px]">
               <img src={capturedImage} alt="Captured" className="max-w-full max-h-[80vh] object-contain shadow-sm" />
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">AI Enhancement</h4>
              <div className="grid grid-cols-2 gap-2">
                {FILTERS.map(f => (
                  <button
                    key={f.id}
                    onClick={() => { setActiveFilter(f.id); applyFinalFilter(capturedImage, f.id); }}
                    className={`py-2 px-3 text-[11px] font-bold rounded-[8px] border-[0.5px] transition-all ${
                      activeFilter === f.id 
                      ? 'bg-indigo-600 text-white border-indigo-600' 
                      : 'bg-white text-gray-500 border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t-[0.5px] border-gray-100 flex flex-col gap-2">
                <button 
                  onClick={() => { const a = document.createElement('a'); a.href = capturedImage; a.download=`Scan-${Date.now()}.png`; a.click(); }} 
                  className="w-full py-3 bg-slate-900 text-white rounded-[8px] font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors"
                >
                  <i className="fa-solid fa-download"></i> Save Scan
                </button>
                <button 
                  onClick={() => { setCapturedImage(null); startCamera(); }} 
                  className="w-full py-3 border-[0.5px] border-gray-200 text-gray-600 rounded-[8px] font-bold text-sm hover:bg-gray-50"
                >
                  Retake
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ScannerTool;
