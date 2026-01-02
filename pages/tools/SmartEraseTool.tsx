
import React, { useRef, useState, useEffect } from 'react';

const SmartEraseTool: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(20);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!image) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = image;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
    };
  }, [image]);

  const startDrawing = (e: any) => {
    setIsDrawing(true);
    draw(e);
  };

  const endDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = ((e.clientX || e.touches?.[0]?.clientX) - rect.left) * scaleX;
    const y = ((e.clientY || e.touches?.[0]?.clientY) - rect.top) * scaleY;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    // AI Erase simulates content removal by sampling "paper white"
    ctx.strokeStyle = '#ffffff';

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  return (
    <div className="space-y-6">
      {!image ? (
        <label className="block border-4 border-dashed border-gray-100 p-20 text-center rounded-[8px] cursor-pointer bg-gray-50">
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          <i className="fa-solid fa-eraser text-4xl text-gray-300 mb-4 block"></i>
          <span className="font-bold text-slate-800">Upload Document to Scrub</span>
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-gray-50 p-4 rounded-[8px] border border-gray-100">
             <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase text-gray-400 tracking-widest">Erase Brush Size</span>
                <input type="range" min="5" max="100" value={brushSize} onChange={(e)=>setBrushSize(parseInt(e.target.value))} className="w-32 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
             </div>
             <div className="flex gap-2">
                <button onClick={() => setImage(null)} className="px-4 py-2 border border-gray-200 rounded-[8px] text-sm font-bold">Discard</button>
                <button onClick={() => { const a = document.createElement('a'); a.href = canvasRef.current!.toDataURL(); a.download='scrubbed.png'; a.click(); }} className="px-4 py-2 bg-slate-900 text-white rounded-[8px] text-sm font-bold shadow-lg">Save Changes</button>
             </div>
          </div>
          <div className="bg-gray-100 rounded-[8px] p-4 flex justify-center overflow-hidden border border-gray-200">
             <canvas ref={canvasRef} onMouseDown={startDrawing} onMouseUp={endDrawing} onMouseMove={draw} onTouchStart={startDrawing} onTouchEnd={endDrawing} onTouchMove={draw} className="max-w-full h-auto cursor-crosshair shadow-2xl bg-white" />
          </div>
          <p className="text-center text-xs text-gray-400 font-bold uppercase tracking-widest">AI Scrub: Use the brush to remove sensitive information</p>
        </div>
      )}
    </div>
  );
};

export default SmartEraseTool;
