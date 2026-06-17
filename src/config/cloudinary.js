'use strict';

const { v2: cloudinary } = require('cloudinary');

/**
 * Configures Cloudinary SDK using environment variables.
 * Must be called before any upload operations.
 */
function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      'Missing Cloudinary credentials. Ensure CLOUDINARY_CLOUD_NAME, ' +
      'CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are set in your .env file.'
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key:    CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure:     true,
  });

  return cloudinary;
}

/**
 * Uploads a file buffer to Cloudinary.
 *
 * @param {Buffer} buffer     - The file buffer from Multer's memoryStorage.
 * @param {string} mimetype   - The MIME type of the uploaded file.
 * @param {string} originalname - Original filename (used to derive a public_id).
 * @returns {Promise<{secure_url: string, public_id: string, format: string, bytes: number}>}
 */
function uploadToCloudinary(buffer, mimetype, originalname) {
  return new Promise((resolve, reject) => {
    // Strip file extension from the original name to use as a base public_id
    const baseName = originalname.replace(/\.[^/.]+$/, '').replace(/\s+/g, '_');
    const folder   = 'file-upload-system';

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id:   baseName,
        resource_type: 'auto',
        overwrite:   false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          secure_url: result.secure_url,
          public_id:  result.public_id,
          format:     result.format,
          bytes:      result.bytes,
        });
      }
    );

    uploadStream.end(buffer);
  });
}

module.exports = { configureCloudinary, uploadToCloudinary };
