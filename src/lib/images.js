// src/lib/images.js
// Used by the admin panel before uploading a photo to Firebase Storage.
// Resizes big phone photos (often 4000px and 5MB) to a sensible size and saves them as WebP,
// so pages stay fast. The pages themselves crop every photo to fit its frame.
export async function prepareImage(file, { maxSize = 1800, quality = 0.82 } = {}) {
    if (!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).');
    if (file.size > 25 * 1024 * 1024) throw new Error('That photo is too large. Please choose one under 25 MB.');
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { bmp = await createImageBitmap(file); }
    const scale = Math.min(1, maxSize / Math.max(bmp.width, bmp.height));
    const width = Math.round(bmp.width * scale), height = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d').drawImage(bmp, 0, 0, width, height);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
    if (!blob) throw new Error('Could not process that photo. Please try another one.');
    return { blob, width, height, type: 'image/webp', bytes: blob.size };
  }