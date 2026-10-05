export type PhotoOrientation = "landscape" | "portrait" | "square";

/** Browser-decoded dimensions already respect the image's EXIF orientation. */
export function getPhotoOrientation(width: number, height: number): PhotoOrientation {
  if (width === height) return "square";
  return width > height ? "landscape" : "portrait";
}