
import React, { useState, useRef, useEffect } from 'react';
import { FILTERS } from '../../constants';

declare const jspdf: any;

interface PageData {
  id: string;
  originalData: string;
  processedData: string;
  filter: string;
  crop: { x: number, y: number, w: number, h: number } | null;
}

const PDFMakerTool: React.FC = () => {
  const [pages, setPages] = useState<PageData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [editingPage, setEditingPage] = useState<number | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Cropping state in editor
  const [cropRect, setCropRect] = useState({ x: 0, y: 0, w: 100, h: 100 });
  const [dragMode, setDragMode] = useState<'none' | 'move' | 'resize'>('none');
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1080 }, height: { ideal: 1920 } } 
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
      setShowScanner(true);
    } catch (err) {
      alert('Camera access denied.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowScanner(false);
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (video) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        addPage(canvas.toDataURL('image/png'));
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = () => addPage(reader.result as string);
        reader.readAsDataURL(file);
      });
    }
  };

  const addPage = (data: string) => {
    const newPage: PageData = {
      id: Math.random().toString(36).substr(2, 9),
      originalData: data,
      processedData: data,
      filter: 'none',
      crop: null
    };
    setPages(prev => [...prev, newPage]);
  };

  const movePage = (index: number, direction: 'left' | 'right') => {
    const newPages = [...pages];
    const newIndex = direction === 'left' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < pages.length) {
      [newPages[index], newPages[newIndex]] = [newPages[newIndex], newPages[index]];
      setPages(newPages);
    }
  };

  const removePage = (index: number) => {
    setPages(prev => prev.filter((_, i) => i !== index));
  };

  const applyChanges = (index: number, filterId: string, finalCrop: any = null) => {
    const page = pages[index];
    const img = new Image();
    img.src = page.originalData;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (finalCrop) {
        const scaleX = img.width / editorContainerRef.current!.clientWidth;
        const scaleY = img.height / editorContainerRef.current!.clientHeight;
        canvas.width = finalCrop.w * scaleX;
        canvas.height = finalCrop.h * scaleY;
        
        switch (filterId) {
          case 'bw': ctx.filter = 'grayscale(100%) contrast(150%)'; break;
          case 'enhance': ctx.filter = 'contrast(130%) saturate(120%) brightness(105%)'; break;
          case 'noshadow': ctx.filter = 'contrast(1.6) brightness(1.1) saturate(0.5)'; break;
          case 'invert': ctx.filter = 'invert(100%)'; break;
          default: ctx.filter = 'none';
        }
        
        ctx.drawImage(
          img, 
          finalCrop.x * scaleX, 
          finalCrop.y * scaleY, 
          finalCrop.w * scaleX, 
          finalCrop.h * scaleY, 
          0, 0, canvas.width, canvas.height
        );
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
        switch (filterId) {
          case 'bw': ctx.filter = 'grayscale(100%) contrast(150%)'; break;
          case 'noshadow': ctx.filter = 'contrast(1.6) brightness(1.1) saturate(0.5)'; break;
          default: ctx.filter = 'none';
        }
        ctx.drawImage(img, 0, 0);
      }
      
      const newPages = [...pages];
      newPages[index] = { ...page, processedData: canvas.toDataURL('image/png'), filter: filterId, crop: finalCrop };
      setPages(newPages);
    };
  };

  const handleDragStart = (mode: 'move' | 'resize', e: any) => {
    if (e.cancelable) e.preventDefault();
    setDragMode(mode);
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    setStartPos({ x: clientX, y: clientY });
  };

  const handleDragMove = (e: any) => {
    if (dragMode === 'none' || !editorContainerRef.current) return;
    if (e.cancelable) e.preventDefault();
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    const deltaX = clientX - startPos.x;
    const deltaY = clientY - startPos.y;
    const container = editorContainerRef.current.getBoundingClientRect();

    if (dragMode === 'move') {
      setCropRect(prev => ({
        ...prev,
        x: Math.max(0, Math.min(container.width - prev.w, prev.x + deltaX)),
        y: Math.max(0, Math.min(container.height - prev.h, prev.y + deltaY))
      }));
    } else {
      setCropRect(prev => ({
        ...prev,
        w: Math.max(40, Math.min(container.width - prev.x, prev.w + deltaX)),
        h: Math.max(40, Math.min(container.height - prev.y, prev.h + deltaY))
      }));
    }
    setStartPos({ x: clientX, y: clientY });
  };

  const generatePDF = async () => {
    if (pages.length === 0) return;
    setIsGenerating(true);
    try {
      const pdf = new jspdf.jsPDF();
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const props = pdf.getImageProperties(page.processedData);
        const width = pdf.internal.pageSize.getWidth();
        const height = (props.height * width) / props.width;
        if (i > 0) pdf.addPage();
        pdf.addImage(page.processedData, 'PNG', 0, 0, width, height);
      }
      pdf.save(`VisionScan-${Date.now()}.pdf`);
    } catch (err) {
      alert('Error generating PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-[0.5px] border-gray-100 pb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Advanced PDF Maker</h3>
          <p className="text-gray-400 text-xs">Full scan, filter, and crop suite for documents.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={startCamera} className="px-4 py-2 border-[0.5px] border-gray-200 rounded-[8px] text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">
            <i className="fa-solid fa-camera mr-2"></i> Scan Page
          </button>
          <input type="file" id="pdf-upload-new" className="hidden" multiple accept="image/*" onChange={handleFileUpload} />
          <label htmlFor="pdf-upload-new" className="px-4 py-2 border-[0.5px] border-gray-200 rounded-[8px] text-xs font-bold text-gray-600 cursor-pointer hover:bg-gray-50 transition-colors">
            <i className="fa-solid fa-images mr-2"></i> Gallery
          </label>
          <button 
            disabled={pages.length === 0 || isGenerating}
            onClick={generatePDF}
            className="px-6 py-2 bg-slate-900 text-white rounded-[8px] text-xs font-bold shadow-lg hover:bg-indigo-600 disabled:opacity-30 transition-all"
          >
            {isGenerating ? 'Building...' : `Export PDF (${pages.length})`}
          </button>
        </div>
      </div>

      {pages.length === 0 ? (
        <div className="py-20 text-center bg-gray-50 border-[0.5px] border-dashed border-gray-200 rounded-[8px]">
          <i className="fa-solid fa-file-invoice text-5xl text-gray-200 mb-4 block"></i>
          <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">No pages added yet</p>
          <p className="text-gray-300 text-xs mt-2">Use scan or upload to begin</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {pages.map((page, idx) => (
            <div key={page.id} className="relative group aspect-[3/4] rounded-[8px] overflow-hidden border-[0.5px] border-gray-200 bg-white shadow-sm hover:border-indigo-300 transition-all">
              <img src={page.processedData} className="w-full h-full object-cover" alt={`Page ${idx+1}`} />
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                 <div className="flex gap-1 mb-1">
                    <button onClick={() => movePage(idx, 'left')} className="w-7 h-7 bg-white/20 hover:bg-white/40 text-white rounded-[4px] flex items-center justify-center">
                      <i className="fa-solid fa-chevron-left text-xs"></i>
                    </button>
                    <button onClick={() => movePage(idx, 'right')} className="w-7 h-7 bg-white/20 hover:bg-white/40 text-white rounded-[4px] flex items-center justify-center">
                      <i className="fa-solid fa-chevron-right text-xs"></i>
                    </button>
                 </div>
                 <button onClick={() => {
                   setEditingPage(idx);
                   setCropRect({ x: 10, y: 10, w: 100, h: 100 });
                 }} className="w-full py-1.5 bg-indigo-600 text-white text-[10px] font-bold rounded-[8px]">Edit / Crop</button>
                 <button onClick={() => removePage(idx)} className="w-full py-1.5 bg-red-600 text-white text-[10px] font-bold rounded-[8px]">Remove</button>
              </div>
              <span className="absolute top-2 left-2 bg-white/90 text-[10px] font-black w-5 h-5 rounded-[4px] flex items-center justify-center shadow-sm">
                {idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {showScanner && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-4">
           <video ref={videoRef} autoPlay playsInline className="max-h-[70vh] w-auto border-[0.5px] border-white/20 rounded-[8px] aspect-[9/16] object-cover" />
           <div className="flex gap-8 mt-10">
              <button onClick={stopCamera} className="w-14 h-14 bg-white/10 text-white rounded-full flex items-center justify-center text-xl">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <button onClick={captureFrame} className="w-20 h-20 bg-white rounded-full border-8 border-white/20 flex items-center justify-center transition-transform active:scale-95">
                <div className="w-14 h-14 bg-indigo-600 rounded-full"></div>
              </button>
           </div>
        </div>
      )}

      {editingPage !== null && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col fade-in">
          <div className="p-4 border-b-[0.5px] border-gray-100 flex items-center justify-between">
            <h4 className="font-bold text-sm">Editor: Page {editingPage + 1}</h4>
            <div className="flex gap-2">
              <button onClick={() => applyChanges(editingPage, pages[editingPage].filter, cropRect)} className="px-5 py-2 bg-indigo-600 text-white rounded-[8px] font-bold text-xs uppercase shadow-sm">Apply & Close</button>
              <button onClick={() => setEditingPage(null)} className="px-5 py-2 bg-gray-100 text-gray-600 rounded-[8px] font-bold text-xs uppercase">Cancel</button>
            </div>
          </div>
          <div className="flex-grow p-4 overflow-y-auto bg-gray-50 flex flex-col items-center">
            <div 
              ref={editorContainerRef}
              onMouseMove={handleDragMove}
              onMouseUp={() => setDragMode('none')}
              onTouchMove={handleDragMove}
              onTouchEnd={() => setDragMode('none')}
              className="relative max-w-full max-h-[60vh] bg-white border-[0.5px] border-gray-200 rounded-[8px] overflow-hidden select-none touch-none"
            >
               <img src={pages[editingPage].originalData} className="max-h-[60vh] w-auto pointer-events-none" />
               <div 
                onMouseDown={(e) => handleDragStart('move', e)}
                onTouchStart={(e) => handleDragStart('move', e)}
                style={{ left: cropRect.x, top: cropRect.y, width: cropRect.w, height: cropRect.h }}
                className="absolute border-2 border-indigo-500 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] cursor-move"
               >
                 <div 
                   onMouseDown={(e) => handleDragStart('resize', e)}
                   onTouchStart={(e) => handleDragStart('resize', e)}
                   className="absolute bottom-0 right-0 w-6 h-6 bg-indigo-600 cursor-se-resize flex items-center justify-center border border-white"
                 ></div>
               </div>
            </div>
            <div className="mt-8 w-full max-w-lg space-y-4">
               <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">AI Image Filters</h5>
               <div className="grid grid-cols-4 gap-2">
                 {FILTERS.map(f => (
                   <button 
                     key={f.id}
                     onClick={() => applyChanges(editingPage, f.id, cropRect)}
                     className={`py-2 text-[10px] font-bold rounded-[8px] border-[0.5px] transition-all ${
                       pages[editingPage].filter === f.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-400 border-gray-200 hover:border-indigo-200'
                     }`}
                   >
                     {f.name}
                   </button>
                 ))}
               </div>
               <p className="text-[9px] text-gray-400 text-center font-medium">Drag the box to crop. Filters apply instantly.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PDFMakerTool;
