import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  uploadBytesResumable,
  UploadTask,
} from 'firebase/storage';
import { storage } from '../firebase';

// Upload une image de produit
export const uploadProductImage = async (
  file: File,
  productId: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  try {
    // Créer une référence avec un nom unique
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `products/${productId}/${fileName}`);

    // Upload avec suivi de progression
    if (onProgress) {
      const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress(progress);
          },
          (error) => {
            console.error('Upload error:', error);
            reject(error);
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          }
        );
      });
    } else {
      // Upload simple sans progression
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    }
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

// Supprimer une image de produit
export const deleteProductImage = async (imageUrl: string): Promise<void> => {
  try {
    // Extraire le chemin depuis l'URL
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// Upload multiple images
export const uploadProductImages = async (
  files: File[],
  productId: string,
  onProgress?: (fileIndex: number, progress: number) => void
): Promise<string[]> => {
  try {
    const uploadPromises = files.map((file, index) =>
      uploadProductImage(file, productId, (progress) => {
        if (onProgress) {
          onProgress(index, progress);
        }
      })
    );

    const urls = await Promise.all(uploadPromises);
    return urls;
  } catch (error) {
    console.error('Error uploading multiple images:', error);
    throw error;
  }
};

// Valider le type de fichier
export const validateImageFile = (file: File): boolean => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  return validTypes.includes(file.type);
};

// Valider la taille du fichier (max 5MB)
export const validateImageSize = (file: File, maxSizeMB: number = 5): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

// ===== SUPPORT ATTACHMENTS =====

/**
 * Upload une pièce jointe pour un ticket de support
 */
export const uploadSupportAttachment = async (
  ticketId: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<{ name: string; url: string; type: string; size: number }> => {
  try {
    // Générer un nom de fichier unique
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `support-attachments/${ticketId}/${timestamp}_${sanitizedFileName}`;
    const storageRef = ref(storage, path);

    // Upload avec suivi de progression si callback fourni
    let downloadURL: string;

    if (onProgress) {
      const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

      downloadURL = await new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            onProgress(progress);
          },
          (error) => {
            console.error('Upload error:', error);
            reject(error);
          },
          async () => {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(url);
          }
        );
      });
    } else {
      await uploadBytes(storageRef, file);
      downloadURL = await getDownloadURL(storageRef);
    }

    return {
      name: file.name,
      url: downloadURL,
      type: file.type,
      size: file.size,
    };
  } catch (error) {
    console.error('Error uploading support attachment:', error);
    throw error;
  }
};

/**
 * Valider un fichier de pièce jointe (types autorisés et taille max 10MB)
 */
export const validateSupportAttachment = (file: File): { valid: boolean; error?: string } => {
  // Types autorisés
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Type de fichier non autorisé. Formats acceptés: images, PDF, Word, Excel, texte',
    };
  }

  // Taille max 10MB
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Le fichier est trop volumineux (max 10MB)',
    };
  }

  return { valid: true };
};
