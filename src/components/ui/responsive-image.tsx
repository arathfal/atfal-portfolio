import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type ResponsiveImageProps = {
  alt: string;
  className?: string;
  fill?: boolean;
  height?: number;
  priority?: boolean;
  sizes?: string;
  sources?: Array<{
    srcSet: string;
    type: string;
  }>;
  src: string;
  width?: number;
};

const responsiveWidths = [48, 96, 160, 320, 640, 960, 1280];

function cloudinaryUrl(src: string, width?: number): string {
  if (!src.includes("res.cloudinary.com") || !src.includes("/image/upload/")) {
    return src;
  }

  const transformation = width
    ? `f_auto,q_auto:eco,w_${width},c_limit`
    : "f_auto,q_auto:eco";

  return src.replace("/image/upload/", `/image/upload/${transformation}/`);
}

export function ResponsiveImage({
  alt,
  className,
  fill = false,
  height,
  priority = false,
  sizes,
  sources,
  src,
  width,
}: ResponsiveImageProps) {
  const isCloudinary = src.includes("res.cloudinary.com/image/upload/");
  const srcSet = isCloudinary
    ? responsiveWidths
        .map((candidate) => `${cloudinaryUrl(src, candidate)} ${candidate}w`)
        .join(", ")
    : undefined;
  const style: CSSProperties | undefined = fill
    ? { height: "100%", inset: 0, position: "absolute", width: "100%" }
    : undefined;

  const image = (
    <img
      src={cloudinaryUrl(src, width)}
      srcSet={srcSet}
      sizes={sizes}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={cn(fill && "absolute inset-0 size-full", className)}
      style={style}
    />
  );

  if (!sources?.length) {
    return image;
  }

  return (
    <picture>
      {sources.map((source) => (
        <source
          key={source.type}
          srcSet={source.srcSet}
          sizes={sizes}
          type={source.type}
        />
      ))}
      {image}
    </picture>
  );
}
