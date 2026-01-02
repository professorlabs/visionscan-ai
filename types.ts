
export enum ToolType {
  OCR = 'ocr',
  SCANNER = 'scanner',
  PDF_MAKER = 'pdf-maker',
  QR_CODE = 'qr-code',
  COMPRESS = 'compress',
  REORDER = 'reorder',
  MERGE = 'merge',
  IMAGE_TO_PDF = 'image-to-pdf',
  PDF_TO_IMAGE = 'pdf-to-image',
  WHITEBOARD = 'whiteboard',
  SMART_ERASE = 'smart-erase',
  CROP = 'crop'
}

export interface ToolMetadata {
  id: ToolType;
  name: string;
  description: string;
  icon: string;
  category: 'Scan' | 'PDF' | 'Edit' | 'Utility';
  isAI: boolean;
}

export interface ImageFilter {
  name: string;
  id: string;
}
