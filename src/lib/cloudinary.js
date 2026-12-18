// src/lib/cloudinary.js
// Uploads a photo from the admin panel to Cloudinary (the school's free photo storage).
//
// 1. The photo is shrunk and converted to WebP on the admin's own device (see images.js).
// 2. It is sent to Cloudinary using the restricted "mothermary_site" upload preset.
// 3. Cloudinary returns a web address. The admin panel saves that address in Firebase.
//
// These two values are NOT secret (they are visible in any website that uses Cloudinary).
// Your API key and API secret are never used here and must never be put in this project.
import { prepareImage } from './images';

export const CLOUD_NAME = 'm6q2zjil';
export const UPLOAD_PRESET = 'mothermary_site';

// Uploads one photo. `onProgress` receives a number from 0 to 100 while it uploads.
export async function uploadPhoto(file, onProgress) {
  const { blob, width, height } = await prepareImage(file);
  const form = new FormData();
  form.append('file', blob, 'photo.webp');
  form.append('upload_preset', UPLOAD_PRESET);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onerror = () => reject(new Error('The upload failed. Please check your internet connection and try again.'));
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
        resolve({ url: data.secure_url, publicId: data.public_id, width: data.width || width, height: data.height || height });
      } else {
        reject(new Error(data.error?.message || 'Cloudinary did not accept that photo. Please try another one.'));
      }
    };
    xhr.send(form);
  });
}

// Makes a Cloudinary photo load faster: smaller size, best format for each visitor's phone.
//   cdn(photo.url, 800)  ->  a version about 800px wide
// Photos that are not on Cloudinary (like the sample pictures) are returned unchanged.
export function cdn(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const t = ['f_auto', 'q_auto', width ? `w_${width}` : null].filter(Boolean).join(',');
  return url.replace('/upload/', `/upload/${t}/`);
}