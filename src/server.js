const express = require('express');
const cors = require('cors');
const multer = require('multer');
const {PDFParse} = require('pdf-parse');
const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');
const { parseInvoiceData } = require('./utils/Extractor.js');


const app = express();
const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed.'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  try {
    const fileBuffer = await fsPromises.readFile(req.file.path);
    const unitArray = new Uint8Array(fileBuffer)
    const data = new PDFParse(unitArray);
    const result = await data.getText()
    const parsedFile = parseInvoiceData(result.text)
    res.json(parsedFile)
  } catch (err) {
    console.error('Failed to parse PDF', err);
    res.status(500).json({ error: 'Failed to parse PDF.' });
  } finally {
    fsPromises.unlink(req.file.path).catch(() => {});
  }
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }

  if (err) {
    return res.status(400).json({ error: err.message || 'Upload failed.' });
  }

  next();
});

app.listen(5000, () => {
  console.log('Server is running on port 5000');
});
