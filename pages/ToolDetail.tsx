
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { TOOLS } from '../constants';
import OCRTool from './tools/OCRTool';
import ScannerTool from './tools/ScannerTool';
import PDFMakerTool from './tools/PDFMakerTool';
import QRScannerTool from './tools/QRScannerTool';
import PDFMergeTool from './tools/PDFMergeTool';
import WhiteboardTool from './tools/WhiteboardTool';
import CompressTool from './tools/CompressTool';
import ReorderTool from './tools/ReorderTool';
import PDFToImageTool from './tools/PDFToImageTool';
import CropTool from './tools/CropTool';
import SmartEraseTool from './tools/SmartEraseTool';

const ToolDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tool = TOOLS.find(t => t.id === id);

  if (!tool) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h1 className="text-2xl font-bold text-gray-800">Tool Not Found</h1>
        <Link to="/" className="mt-4 text-indigo-600 font-bold">Return Home</Link>
      </div>
    );
  }

  const renderTool = () => {
    switch (tool.id) {
      case 'ocr': return <OCRTool />;
      case 'scanner': return <ScannerTool />;
      case 'pdf-maker': 
      case 'image-to-pdf': return <PDFMakerTool />;
      case 'qr-code': return <QRScannerTool />;
      case 'merge': return <PDFMergeTool />;
      case 'whiteboard': return <WhiteboardTool />;
      case 'compress': return <CompressTool />;
      case 'reorder': return <ReorderTool />;
      case 'pdf-to-image': return <PDFToImageTool />;
      case 'crop': return <CropTool />;
      case 'smart-erase': return <SmartEraseTool />;
      default:
        return (
          <div className="p-12 text-center bg-gray-50 border-[0.5px] border-gray-200 rounded-[8px]">
             <i className="fa-solid fa-hammer text-4xl text-gray-300 mb-4"></i>
             <h2 className="text-xl font-bold text-gray-600">Feature Under Enhanced Development</h2>
             <p className="text-gray-500 mt-2">This tool is currently being upgraded for enterprise scale.</p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <nav className="flex items-center text-xs text-gray-400 mb-3 space-x-2">
            <Link to="/" className="hover:text-indigo-600">Dashboard</Link>
            <i className="fa-solid fa-chevron-right text-[8px]"></i>
            <span className="text-gray-600">{tool.name}</span>
          </nav>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-[8px] flex items-center justify-center text-white text-lg">
              <i className={`fa-solid ${tool.icon}`}></i>
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 leading-tight">{tool.name}</h1>
              <p className="text-gray-500 text-xs mt-0.5">{tool.description}</p>
            </div>
          </div>
        </div>
        {tool.isAI && (
          <div className="self-start sm:self-center flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-[8px] font-bold text-[10px] uppercase tracking-wider border-[0.5px] border-indigo-100">
            <i className="fa-solid fa-wand-magic-sparkles"></i>
            AI Driven
          </div>
        )}
      </div>

      {/* Tool Container: Minimalist, app-like, thin border, no shadow */}
      <div className="border-[0.5px] border-gray-200 rounded-[8px] p-4 sm:p-8 min-h-[500px] bg-white/50 backdrop-blur-sm">
        {renderTool()}
      </div>
    </div>
  );
};

export default ToolDetail;
