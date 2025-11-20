import fs from 'fs/promises';
import path from 'path';
import pdfParse from 'pdf-parse';
import { createWorker } from 'tesseract.js';
import { config } from '../config';

/**
 * File Processing Service
 * Handles PDF parsing, OCR, and file conversions
 */

export interface ParsedFile {
  text: string;
  pageCount?: number;
  method: 'pdf' | 'ocr' | 'text';
}

/**
 * Parse PDF file and extract text
 */
export async function parsePDF(filePath: string): Promise<ParsedFile> {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);

    return {
      text: data.text,
      pageCount: data.numpages,
      method: 'pdf',
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Perform OCR on image file
 */
export async function performOCR(filePath: string): Promise<ParsedFile> {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(filePath);
    await worker.terminate();

    return {
      text,
      method: 'ocr',
    };
  } catch (error) {
    throw new Error(`Failed to perform OCR: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Read plain text file
 */
export async function parseTextFile(filePath: string): Promise<ParsedFile> {
  try {
    const text = await fs.readFile(filePath, 'utf-8');

    return {
      text,
      method: 'text',
    };
  } catch (error) {
    throw new Error(`Failed to read text file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Convert text to PDF (mock implementation)
 */
export async function textToPDF(text: string, outputPath: string): Promise<string> {
  // In production, use a library like pdfkit or puppeteer
  // For now, create a simple text file with .pdf extension as a placeholder
  try {
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/Resources <<
/Font <<
/F1 <<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
>>
>>
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj
4 0 obj
<<
/Length ${text.length + 100}
>>
stream
BT
/F1 12 Tf
50 700 Td
(${text.replace(/\n/g, ') Tj T* (').substring(0, 1000)}) Tj
ET
endstream
endobj
xref
0 5
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
%%EOF`;

    await fs.writeFile(outputPath, pdfContent);
    return outputPath;
  } catch (error) {
    throw new Error(`Failed to convert text to PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Compress PDF (mock implementation)
 */
export async function compressPDF(inputPath: string, outputPath: string): Promise<string> {
  // In production, use ghostscript or similar
  // For now, just copy the file
  try {
    await fs.copyFile(inputPath, outputPath);
    return outputPath;
  } catch (error) {
    throw new Error(`Failed to compress PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Cleanup temporary files
 */
export async function cleanupFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // Ignore cleanup errors
    console.error(`Failed to cleanup file ${filePath}:`, error);
  }
}

/**
 * Ensure upload directories exist
 */
export async function ensureUploadDirs(): Promise<void> {
  try {
    await fs.mkdir(config.upload.uploadDir, { recursive: true });
    await fs.mkdir(config.upload.tempDir, { recursive: true });
  } catch (error) {
    console.error('Failed to create upload directories:', error);
  }
}
