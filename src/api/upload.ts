import { uploadFile } from './client';
import type { LocalImage, UploadResult } from './types';

export const uploadImage = (image: LocalImage) => uploadFile<UploadResult>('/upload/image', image);
