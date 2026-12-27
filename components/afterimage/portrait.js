export function portraitSource(photo) {
  if (!photo.isConnected) return photo;
  const source = document.createElement('canvas');
  source.width = photo.naturalWidth;
  source.height = photo.naturalHeight;
  source.getContext('2d').drawImage(photo, 0, 0);
  return source;
}
