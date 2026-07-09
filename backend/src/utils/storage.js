const admin = require('firebase-admin');
const fs = require('fs/promises');
const path = require('path');

/**
 * Uploads a file to Firebase Storage and returns the public URL.
 * Falls back to local storage if Firebase is not properly initialized or if no credentials exist.
 * @param {string} filePath - Local path to the file
 * @param {string} destination - Destination path in the bucket (e.g., 'receipts/fees/FEE-001.pdf')
 * @returns {Promise<string>} - The signed URL or local relative URL
 */
async function uploadToStorage(filePath, destination) {
  try {
    // Check if Firebase was initialized and has a bucket
    const bucket = admin.storage().bucket();
    
    // Test bucket access
    await bucket.getMetadata();

    // Upload the file
    await bucket.upload(filePath, {
      destination: destination,
      metadata: {
        contentType: 'application/pdf',
      }
    });

    const file = bucket.file(destination);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: '03-01-2500' // Far in the future
    });

    return url;
  } catch (error) {
    console.warn('Firebase Storage fallback: Using local storage. Error:', error.message);
    
    // Local storage fallback
    // We already have the file at filePath. 
    // We need to move it to the 'uploads' directory if it's not already there in the correct structure.
    const uploadsDir = path.resolve(__dirname, '..', '..', 'uploads');
    const finalPath = path.join(uploadsDir, destination);
    const finalDir = path.dirname(finalPath);

    await fs.mkdir(finalDir, { recursive: true });
    
    // If filePath is different from finalPath, copy it
    if (path.resolve(filePath) !== path.resolve(finalPath)) {
      await fs.copyFile(filePath, finalPath);
    }

    // Return the relative path for local storage
    return destination.replace(/\\/g, '/');
  }
}

module.exports = {
  uploadToStorage
};
