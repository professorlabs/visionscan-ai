
import { ToolMetadata, ToolType } from './types';

export const TOOLS: ToolMetadata[] = [
  { id: ToolType.SCANNER, name: 'AI Smart Scanner', description: 'Scan docs with auto-edge detection and AI enhancement.', icon: 'fa-camera', category: 'Scan', isAI: true },
  { id: ToolType.OCR, name: 'AI Text Extraction', description: 'Extract text from any image using powerful local OCR.', icon: 'fa-file-lines', category: 'Utility', isAI: true },
  { id: ToolType.PDF_MAKER, name: 'Professional PDF Maker', description: 'Create multi-page professional PDFs in seconds.', icon: 'fa-file-pdf', category: 'PDF', isAI: false },
  { id: ToolType.CROP, name: 'Flexible Crop', description: 'High-precision image cropping with smart ratios.', icon: 'fa-crop-simple', category: 'Edit', isAI: false },
  { id: ToolType.QR_CODE, name: 'Smart QR Scanner', description: 'Instant QR and barcode recognition.', icon: 'fa-qrcode', category: 'Scan', isAI: false },
  { id: ToolType.COMPRESS, name: 'PDF Compressor', description: 'Reduce PDF file size without losing quality.', icon: 'fa-compress', category: 'PDF', isAI: false },
  { id: ToolType.REORDER, name: 'Page Manager', description: 'Reorder, add, or remove PDF pages easily.', icon: 'fa-layer-group', category: 'PDF', isAI: false },
  { id: ToolType.MERGE, name: 'PDF Merge', description: 'Combine multiple PDF files into one document.', icon: 'fa-object-group', category: 'PDF', isAI: false },
  { id: ToolType.IMAGE_TO_PDF, name: 'Batch Image to PDF', description: 'Convert multiple images into a single PDF.', icon: 'fa-images', category: 'PDF', isAI: false },
  { id: ToolType.PDF_TO_IMAGE, name: 'PDF to Image (ZIP)', description: 'Export PDF pages as high-quality images.', icon: 'fa-file-image', category: 'PDF', isAI: false },
  { id: ToolType.WHITEBOARD, name: 'Interactive Board', description: 'Digital canvas for notes and drawings.', icon: 'fa-chalkboard', category: 'Edit', isAI: false },
  { id: ToolType.SMART_ERASE, name: 'AI Smart Erase', description: 'Remove unwanted elements from scanned documents.', icon: 'fa-eraser', category: 'Edit', isAI: true },
];

export const FILTERS = [
  { id: 'none', name: 'Original' },
  { id: 'lighten', name: 'Lighten' },
  { id: 'enhance', name: 'AI Enhance' },
  { id: 'noshadow', name: 'No Shadow' },
  { id: 'bw', name: 'B&W' },
  { id: 'grayscale', name: 'Grayscale' },
  { id: 'invert', name: 'Invert' },
  { id: 'nowm', name: 'No Watermark' },
];
