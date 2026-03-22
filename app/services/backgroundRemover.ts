/**
 * Background Remover Service
 * Wraps @imgly/background-removal with progress tracking.
 */

export type ProgressCallback = (progress: number) => void;

export async function removeBackground(
  imageUrl: string,
  onProgress?: ProgressCallback
): Promise<string> {
  const { removeBackground: removeBg } = await import(
    "@imgly/background-removal"
  );

  const blob = await removeBg(imageUrl, {
    progress: (key: string, current: number, total: number) => {
      if (onProgress && total > 0) {
        const percent = Math.round((current / total) * 100);
        onProgress(percent);
      }
    },
  });

  return URL.createObjectURL(blob);
}
