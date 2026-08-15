const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParseModule = require('pdf-parse');

// Safe PDF parsing helper supporting both function exports & ES Class constructors
async function extractPdfData(fileBuffer) {
  const uint8 = new Uint8Array(fileBuffer);

  const funcParser = typeof pdfParseModule === 'function' 
    ? pdfParseModule 
    : (pdfParseModule.default && typeof pdfParseModule.default === 'function' ? pdfParseModule.default : null);

  if (funcParser) {
    try {
      const res = await funcParser(fileBuffer, { max: 0 });
      if (res && res.text) return res;
    } catch (e) {
      if (!e.message.includes('without \'new\'')) throw e;
    }
  }

  const ClassParser = pdfParseModule.PDFParse || (pdfParseModule.default && pdfParseModule.default.PDFParse) || funcParser;
  if (ClassParser) {
    const parser = new ClassParser(uint8);
    if (typeof parser.load === 'function') {
      await parser.load();
    }
    let text = '';
    if (typeof parser.getText === 'function') {
      const textRes = await parser.getText();
      text = typeof textRes === 'string' ? textRes : (textRes?.text || '');
    }
    return {
      text: text,
      numpages: parser.numPages || 1
    };
  }

  throw new Error('PDF parser candidate not found');
}

// Configure multer for file uploads in memory (up to 300MB for large textbooks/PDFs)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 300 * 1024 * 1024 }
});

// In-memory document storage for uploaded PDFs
let uploadedDocuments = [
  {
    id: 1,
    title: 'Advanced_React_Patterns.pdf',
    uploadedAt: new Date().toISOString(),
    pagesCount: 4,
    pages: [
      {
        pageNumber: 1,
        title: 'Chapter 1: React Foundations & State Architecture',
        content: 'In modern React development, state management is the backbone of dynamic user interfaces. The introduction of Hooks in React 16.8 transformed how developers manage lifecycle events and local state without writing class components. Understanding when to use local state versus global state is vital for application performance and maintainability.'
      },
      {
        pageNumber: 2,
        title: 'Chapter 2: The useHook Pattern & Memory Optimization',
        content: 'When handling asynchronous side effects or memory-intensive calculations, hooks like useMemo and useCallback prevent unnecessary component re-renders. By memoizing callback functions across renders, React retains reference equality for props passed to child components wrapped in React.memo.'
      },
      {
        pageNumber: 3,
        title: 'Chapter 3: Server Components vs Client Components',
        content: 'React Server Components (RSC) enable rendering UI elements on the server before transmitting zero-bundle-size HTML to the client. This dramatically reduces JavaScript bundle sizes while improving Initial Page Load (FCP). Client components are still utilized whenever user interactivity, state hooks, or browser event listeners are required.'
      },
      {
        pageNumber: 4,
        title: 'Chapter 4: Advanced Async Patterns & Suspense',
        content: 'React Suspense allows components to wait for asynchronous data fetching before rendering. By integrating Suspense boundaries with data streaming, modern frameworks stream HTML chunks incrementally, allowing users to interact with critical UI elements without waiting for complete page payloads.'
      }
    ]
  }
];

// Helper: Deep-clean extracted text from PDF binary artifacts, streams, and headers
function cleanExtractedText(raw) {
  if (!raw) return '';

  return raw
    // Remove raw binary PDF objects, stream boundaries, and object headers
    .replace(/%PDF-\d\.\d[\s\S]*?xref/g, '')
    .replace(/endstreamendobj\d+.*?>>stream[\s\S]*?endstream/gi, '')
    .replace(/endstream\s*endobj/gi, '')
    .replace(/<<\s*\/[\s\S]*?>>/g, '')
    .replace(/\d+ \d+ obj[\s\S]*?endobj/g, '')
    .replace(/stream[\s\S]*?endstream/g, '')
    // Remove PDF keywords & internal dictionary tags
    .replace(/\/(Type|Subtype|Filter|FlateDecode|Length|Width|Height|BitsPerComponent|ColorSpace|ObjStm|XObject|Font|Resources|MediaBox|CropBox|BleedBox|TrimBox|ArtBox|Contents|Parent|Kids|Count|Pages|Catalog|Info|Root|Size|Prev|ID|Encrypt|ExtGState|ProcSet|Pattern|Shading|XRef|Linearized|FileSize|FontDescriptor|CharSet|Encoding)\b[^\n]*/g, '')
    // Remove lines that look like PDF binary metadata or object references
    .replace(/^.*?(%PDF-|xref|\b0 \d+ f\b|\b0 n\b|endstream|endobj|BBox|ObjStm|GS\d+|TT\d+|R\/|\/R\d+|Tj\s|Tf\s|Td\s|BT\s|ET\s).*$/gm, '')
    // Remove hex-encoded binary runs (4+ consecutive hex chars)
    .replace(/(?:[0-9a-fA-F]{2}\s?){6,}/g, ' ')
    // Collapse multiple spaces & empty lines
    .replace(/[ \t]{3,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    // Remove non-printable characters except standard whitespace
    .replace(/[^\x20-\x7E\n\r\t\u00A0-\uFFFF]/g, '')
    .trim();
}

// Helper: Split extracted full text into clean, structured pages
function parseTextToPages(text, docTitle, numpages) {
  const cleaned = cleanExtractedText(text);

  if (!cleaned || cleaned.length < 15) {
    return [{
      pageNumber: 1,
      title: `Page 1 - ${docTitle.replace(/\.pdf$/i, '')}`,
      content: 'This PDF appears to be image-based, scanned, or encrypted. Text extraction could not find selectable text characters. Please use a text-selectable PDF for best results.'
    }];
  }

  // Split text by PDF form-feed (\f) page breaks
  let rawPages = cleaned.split(/\f|\n{4,}/).map(p => p.trim()).filter(p => p.length > 5);

  // Fallback: If form-feed separation yielded single huge chunk, divide into ~900 char sections
  if (rawPages.length <= 1) {
    const chunkSize = 900;
    rawPages = [];
    const lines = cleaned.split('\n');
    let current = '';
    for (const line of lines) {
      current += line + '\n';
      if (current.length >= chunkSize) {
        rawPages.push(current.trim());
        current = '';
      }
    }
    if (current.trim().length > 5) rawPages.push(current.trim());
  }

  if (rawPages.length === 0) {
    rawPages = [cleaned.trim()];
  }

  return rawPages.map((content, idx) => {
    const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
    const firstLine = lines[0] || '';
    const headingTitle = (firstLine.length > 4 && firstLine.length < 75)
      ? firstLine
      : `Section ${idx + 1}: ${docTitle.replace(/\.pdf$/i, '')}`;

    return {
      pageNumber: idx + 1,
      title: headingTitle,
      content: content
    };
  });
}

// POST /api/pdf/upload — Upload & parse student PDF
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    let docTitle = 'Student_Uploaded_Document.pdf';
    let formattedPages = [];

    if (req.file) {
      docTitle = req.file.originalname || docTitle;
      const fileBuffer = req.file.buffer;

      if (req.file.mimetype === 'application/pdf' || docTitle.toLowerCase().endsWith('.pdf')) {
        try {
          const parsed = await extractPdfData(fileBuffer);
          formattedPages = parseTextToPages(parsed.text, docTitle, parsed.numpages);
        } catch (pdfErr) {
          console.error('pdf-parse error:', pdfErr.message);
          formattedPages = [{
            pageNumber: 1,
            title: `Page 1 - ${docTitle.replace(/\.pdf$/i, '')}`,
            content: `Unable to extract selectable text from "${docTitle}". The file may be password-protected, encrypted, or an image scan. Please convert or re-save as a standard text PDF.`
          }];
        }
      } else {
        // Plain text or markdown file upload
        const rawText = fileBuffer.toString('utf-8');
        formattedPages = parseTextToPages(rawText, docTitle);
      }
    } else if (req.body && (req.body.text || req.body.pages)) {
      docTitle = req.body.title || docTitle;
      if (Array.isArray(req.body.pages) && req.body.pages.length > 0) {
        formattedPages = req.body.pages.map((p, idx) => ({
          pageNumber: idx + 1,
          title: p.title || `Page ${idx + 1}`,
          content: p.content || p.text || 'Extracted content',
        }));
      } else if (typeof req.body.text === 'string') {
        formattedPages = parseTextToPages(req.body.text, docTitle);
      }
    } else {
      return res.status(400).json({ error: 'No file or valid text content provided for upload.' });
    }

    const newId = Date.now();
    const newDoc = {
      id: newId,
      title: docTitle,
      uploadedAt: new Date().toISOString(),
      pagesCount: formattedPages.length,
      pages: formattedPages,
    };

    // Save to DB if connected
    const { db, schema, isConnected } = require('../db');
    if (isConnected() && db) {
      try {
        await db.insert(schema.pdfDocuments).values({
          userId: req.user?.id || 1,
          title: docTitle,
          pagesCount: formattedPages.length,
          pagesData: formattedPages,
        });
      } catch (dbErr) {
        console.warn('PDF DB insert notice:', dbErr.message);
      }
    }

    uploadedDocuments.unshift(newDoc);

    res.status(201).json({
      message: 'PDF uploaded and parsed successfully!',
      document: newDoc,
    });
  } catch (error) {
    console.error('Upload handler error:', error);
    res.status(500).json({ error: 'Failed to process and parse uploaded file.' });
  }
});

// GET /api/pdf — Get all PDFs
router.get('/', async (req, res) => {
  const { db, schema, isConnected } = require('../db');
  if (isConnected() && db) {
    try {
      const dbDocs = await db.select().from(schema.pdfDocuments);
      if (dbDocs.length > 0) {
        return res.json({
          documents: dbDocs.map(d => ({
            id: d.id,
            title: d.title,
            uploadedAt: d.uploadedAt,
            pagesCount: d.pagesCount || (d.pagesData ? d.pagesData.length : 1),
          }))
        });
      }
    } catch (e) {
      console.warn('PDF DB get notice:', e.message);
    }
  }

  res.json({
    documents: uploadedDocuments.map(d => ({
      id: d.id,
      title: d.title,
      uploadedAt: d.uploadedAt,
      pagesCount: d.pagesCount || d.pages.length,
    })),
  });
});

// GET /api/pdf/:id — Get specific PDF details and pages
router.get('/:id', async (req, res) => {
  const { db, schema, isConnected } = require('../db');
  const reqId = String(req.params.id);

  if (isConnected() && db) {
    try {
      const dbDoc = await db.select().from(schema.pdfDocuments).where(eq(schema.pdfDocuments.id, Number(reqId)));
      if (dbDoc.length > 0) {
        const d = dbDoc[0];
        return res.json({
          document: {
            id: d.id,
            title: d.title,
            uploadedAt: d.uploadedAt,
            pagesCount: d.pagesCount,
            pages: d.pagesData || [],
          }
        });
      }
    } catch (e) {
      console.warn('PDF DB detail notice:', e.message);
    }
  }

  const doc = uploadedDocuments.find(d => String(d.id) === reqId);
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }
  res.json({ document: doc });
});

// GET /api/pdf/:id/search — Search text within specific PDF document
router.get('/:id/search', (req, res) => {
  const doc = uploadedDocuments.find(d => String(d.id) === String(req.params.id));
  if (!doc) {
    return res.status(404).json({ error: 'Document not found' });
  }

  const query = (req.query.q || '').trim().toLowerCase();
  if (!query) {
    return res.json({ matches: [], totalMatches: 0 });
  }

  const matches = [];
  doc.pages.forEach(page => {
    const textLower = page.content.toLowerCase();
    let pos = textLower.indexOf(query);
    while (pos !== -1) {
      const snippetStart = Math.max(0, pos - 30);
      const snippetEnd = Math.min(page.content.length, pos + query.length + 30);
      const snippet = '...' + page.content.slice(snippetStart, snippetEnd).trim() + '...';

      matches.push({
        pageNumber: page.pageNumber,
        pageTitle: page.title,
        snippet: snippet,
        index: pos
      });
      pos = textLower.indexOf(query, pos + query.length);
    }
  });

  res.json({
    query,
    totalMatches: matches.length,
    matches
  });
});

// DELETE /api/pdf/:id — Delete uploaded document
router.delete('/:id', (req, res) => {
  const idToDelete = String(req.params.id);
  const initialLength = uploadedDocuments.length;
  uploadedDocuments = uploadedDocuments.filter(d => String(d.id) !== idToDelete);

  if (uploadedDocuments.length === initialLength) {
    return res.status(404).json({ error: 'Document not found' });
  }

  res.json({ message: 'Document deleted successfully', id: idToDelete });
});

module.exports = router;

