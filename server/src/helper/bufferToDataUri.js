// Helper: Convert Buffer to Base64 Data URI for instant Expo rendering
export const bufferToDataUri = (buffer, mimeType = 'image/png') => {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
};