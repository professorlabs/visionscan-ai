
import React, { useState, useRef, useEffect } from 'react';

const CropTool: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [cropRect, setCropRect] = useState({ x: 50, y: 50, w: 200, h: 200 });
  const [dragMode, setDragMode] = useState<'none' | 'move' | 'resize'>('none');
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleStart = (mode: 'move' | 'resize', e: any) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    setDragMode(mode);
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    setStartPos({ x: clientX, y: clientY });
  };

  const handleMove = (e: any) => {
    if (dragMode === 'none' || !containerRef.current) return;
    if (e.cancelable) e.preventDefault();
    
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    
    const deltaX = clientX - startPos.x;
    const deltaY = clientY - startPos.y;
    
    const container = containerRef.current.getBoundingClientRect();

    if (dragMode === 'move') {
      setCropRect(prev => ({
        ...prev,
        x: Math.max(0, Math.min(container.width - prev.w, prev.x + deltaX)),
        y: Math.max(0, Math.min(container.height - prev.h, prev.y + deltaY))
      }));
    } else if (dragMode === 'resize') {
      setCropRect(prev => ({
        ...prev,
        w: Math.max(50, Math.min(container.width - prev.x, prev.w + deltaX)),
        h: Math.max(50, Math.min(container.height - prev.y, prev.h + deltaY))
      }));
    }
    
    setStartPos({ x: clientX, y: clientY });
  };

  const performCrop = () => {
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.src = image!;
    img.onload = () => {
      const container = containerRef.current!;
      const scaleX = img.width / container.clientWidth;
      const scaleY = img.height / container.clientHeight;
      
      canvas.width = cropRect.w * scaleX;
      canvas.height = cropRect.h * scaleY;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(
          img, 
          cropRect.x * scaleX, 
          cropRect.y * scaleY, 
          cropRect.w * scaleX, 
          cropRect.h * scaleY, 
          0, 0, 
          canvas.width, 
          canvas.height
        );
        const a = document.createElement('a');
        a.href = canvas.toDataURL();
        a.download = `Crop-${Date.now()}.png`;
        a.click();
      }
    };
  };

  return (
    <div className="space-y-8">
      {!image ? (
        <label className="block border-4 border-dashed border-gray-100 p-20 text-center rounded-[8px] cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mx-auto mb-4 border border-gray-200">
            <i className="fa-solid fa-crop text-2xl text-indigo-600"></i>
          </div>
          <span className="font-bold text-slate-800">Select Image to Crop</span>
          <p className="text-gray-400 text-xs mt-1">PNG, JPG, WEBP</p>
        </label>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-gray-50 p-4 rounded-[8px] border-[0.5px] border-gray-200">
            <h4 className="font-bold text-slate-800 text-sm">Flexible Crop Tool</h4>
            <div className="flex gap-2">
               <button onClick={() => setImage(null)} className="px-3 py-1.5 border-[0.5px] border-gray-200 rounded-[8px] font-bold text-xs">Discard</button>
               <button onClick={performCrop} className="px-4 py-1.5 bg-indigo-600 text-white rounded-[8px] font-bold text-xs shadow-lg">Download</button>
            </div>
          </div>
          <div 
            ref={containerRef}
            onMouseMove={handleMove}
            onMouseUp={() => setDragMode('none')}
            onMouseLeave={() => setDragMode('none')}
            onTouchMove={handleMove}
            onTouchEnd={() => setDragMode('none')}
            className="relative bg-gray-200 rounded-[8px] overflow-hidden select-none cursor-default touch-none"
          >
            <img src={image} className="w-full h-auto pointer-events-none border-[0.5px] border-gray-300" alt="To crop" />
            <div 
              onMouseDown={(e) => handleStart('move', e)}
              onTouchStart={(e) => handleStart('move', e)}
              style={{ left: cropRect.x, top: cropRect.y, width: cropRect.w, height: cropRect.h }}
              className="absolute border-2 border-indigo-500 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] cursor-move transition-[box-shadow]"
            >
               {/* Resize Handle */}
               <div 
                 onMouseDown={(e) => handleStart('resize', e)}
                 onTouchStart={(e) => handleStart('resize', e)}
                 className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-600 cursor-se-resize flex items-center justify-center shadow-lg border-2 border-white -translate-x-1/2 -translate-y-1/2 rounded-full"
               >
                 <div className="w-2 h-2 bg-white rounded-full"></div>
               </div>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
            Drag the box to move • Use the blue corner to resize
          </p>
        </div>
      )}
    </div>
  );
};

export default CropTool;
