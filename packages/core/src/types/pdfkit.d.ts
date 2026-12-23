/** Ambient types for pdfkit (bundled types are not shipped by the package). */
declare module 'pdfkit' {
  interface PDFKitOptions {
    size?: string | [number, number]
    layout?: 'portrait' | 'landscape'
    margin?: number
    compress?: boolean
    info?: Record<string, unknown>
  }
  interface TextOptions {
    width?: number
    align?: 'left' | 'center' | 'right'
    continued?: boolean
    lineBreak?: boolean
    ellipsis?: boolean
  }
  class PDFDocument {
    constructor(options?: PDFKitOptions)
    y: number
    page: { width: number; height: number; margins: { top: number; bottom: number; left: number; right: number } }
    font(name: string, size?: number): PDFDocument
    fontSize(size: number): PDFDocument
    fillColor(color: string): PDFDocument
    fill(color: string): PDFDocument
    stroke(color: string): PDFDocument
    rect(x: number, y: number, width: number, height: number): PDFDocument
    text(content: string, x?: number, y?: number, options?: TextOptions): PDFDocument
    moveDown(lines?: number): PDFDocument
    addPage(options?: PDFKitOptions): PDFDocument
    end(): PDFDocument
    on(event: string, listener: (...args: never[]) => void): PDFDocument
  }
  export = PDFDocument
}
