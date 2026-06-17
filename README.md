# 📁 File Upload System

A production-ready **Node/Express** REST API that accepts image uploads via **Multer** and stores them on **Cloudinary**. It enforces a configurable file-size limit and MIME-type allowlist, and returns the resulting `secure_url` and `public_id` in the JSON response.

---

## 🚀 Features

| Feature | Detail |
|---|---|
| Upload endpoint | `POST /api/upload` — `multipart/form-data`, field name `file` |
| Size guard | Configurable via `MAX_FILE_SIZE_MB` (default **5 MB**) |
| MIME filter | JPEG · PNG · GIF · WebP · SVG · BMP · TIFF |
| Cloudinary | Uploads via official SDK v2 stream API (no temp files on disk) |
| Error codes | `413` oversized · `415` wrong type · `400` missing file · `502` Cloudinary failure |
| Health check | `GET /api/health` |
| Graceful shutdown | Handles `SIGTERM` / `SIGINT` |

---

## 📂 Project Structure

```
file-upload-system/
├── src/
│   ├── config/
│   │   ├── cloudinary.js      # Cloudinary SDK init & upload helper
│   │   └── multer.js          # Multer storage, MIME filter, size limit
│   ├── controllers/
│   │   └── uploadController.js # Route handlers
│   ├── middleware/
│   │   └── errorHandler.js    # Global error & 404 middleware
│   ├── routes/
│   │   └── uploadRoutes.js    # Express router
│   ├── app.js                 # Express app factory
│   └── server.js              # Entry point (dotenv + listen)
├── .env.example               # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Setup

### 1. Clone & install

```bash
git clone <your-repo-url>
cd file-upload-system
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your **Cloudinary** credentials (found in the [Cloudinary Console](https://console.cloudinary.com/)):

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here

PORT=3000
NODE_ENV=development
MAX_FILE_SIZE_MB=5
```

### 3. Start the server

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

---

## 📡 API Reference

### `GET /api/health`

Returns service status and current limits.

**Response `200`:**
```json
{
  "success": true,
  "status": "ok",
  "service": "file-upload-system",
  "timestamp": "2026-06-17T20:00:00.000Z",
  "limits": {
    "max_file_size_mb": 5,
    "allowed_types": ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml", "image/bmp", "image/tiff"]
  }
}
```

---

### `POST /api/upload`

Upload a single image file.

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `file`

**Success `201`:**
```json
{
  "success": true,
  "message": "File uploaded successfully.",
  "data": {
    "secure_url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/file-upload-system/photo.jpg",
    "public_id": "file-upload-system/photo",
    "format": "jpg",
    "size_bytes": 204800,
    "original_name": "photo.jpg"
  }
}
```

**Error responses:**

| Scenario | Status | `code` |
|---|---|---|
| No file provided | `400` | — |
| Wrong field name | `400` | `LIMIT_UNEXPECTED_FILE` |
| File exceeds size limit | `413` | `LIMIT_FILE_SIZE` |
| Unsupported MIME type | `415` | `INVALID_MIME_TYPE` |
| Cloudinary failure | `502` | — |
| Route not found | `404` | `NOT_FOUND` |

---

## 🧪 curl Test Examples

### Upload a valid image

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/path/to/your/image.jpg"
```

### Upload with verbose output

```bash
curl -v -X POST http://localhost:3000/api/upload \
  -F "file=@./sample.png"
```

### Test the health endpoint

```bash
curl http://localhost:3000/api/health
```

### Trigger a MIME-type error (send a text file)

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@./README.md;type=text/markdown"
```

**Expected `415` response:**
```json
{
  "success": false,
  "error": "Unsupported file type: \"text/markdown\". Allowed types: image/jpeg, ...",
  "code": "INVALID_MIME_TYPE"
}
```

### Trigger a file-size error (PowerShell – create a dummy 6 MB file)

```powershell
# Create a 6 MB dummy file
[System.IO.File]::WriteAllBytes("bigfile.jpg", [byte[]]::new(6 * 1024 * 1024))

curl -X POST http://localhost:3000/api/upload -F "file=@bigfile.jpg"
```

**Expected `413` response:**
```json
{
  "success": false,
  "error": "File too large. Maximum allowed size is 5MB.",
  "code": "LIMIT_FILE_SIZE"
}
```

---

## 🔒 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `CLOUDINARY_CLOUD_NAME` | ✅ | — | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | — | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | — | Your Cloudinary API secret |
| `PORT` | ❌ | `3000` | HTTP port to listen on |
| `NODE_ENV` | ❌ | `development` | `development` or `production` |
| `MAX_FILE_SIZE_MB` | ❌ | `5` | Maximum upload size in megabytes |

---

## 🛠️ Dependencies

| Package | Purpose |
|---|---|
| `express` | HTTP server framework |
| `multer` | `multipart/form-data` parser & file validation |
| `cloudinary` | Official Cloudinary Node SDK v2 |
| `dotenv` | Loads `.env` into `process.env` |
| `nodemon` | (dev) Auto-restart on file changes |

---

## 📝 License

MIT
