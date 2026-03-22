declare module "imagetracerjs" {
  interface ImageTracerOptions {
    ltres?: number;
    qtres?: number;
    pathomit?: number;
    colorsampling?: number;
    numberofcolors?: number;
    mincolorratio?: number;
    colorquantcycles?: number;
    layering?: number;
    strokewidth?: number;
    scale?: number;
    roundcoords?: number;
    blurradius?: number;
    blurdelta?: number;
    [key: string]: unknown;
  }

  const ImageTracer: {
    imagedataToSVG(
      imageData: ImageData,
      options?: string | ImageTracerOptions
    ): string;
    imageToSVG(
      url: string,
      callback: (svgString: string) => void,
      options?: string | ImageTracerOptions
    ): void;
  };

  export default ImageTracer;
}
