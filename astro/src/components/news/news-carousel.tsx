import type { Image } from "@sanity/types";
import Carousel from "../embla-carousel";
import { urlFor } from "../../modules/news/image.utils";

function getOptimizedImageUrl(
  image: Image,
  width: number,
  format: "webp" = "webp",
) {
  return urlFor(image).width(width).format(format).quality(85).url();
}

function generateSrcSet(image: Image, format: "webp" = "webp") {
  const sizes = [400, 600, 800, 1000];
  return sizes
    .map((size) => `${getOptimizedImageUrl(image, size, format)} ${size}w`)
    .join(", ");
}

export default function NewsCarousel({
  images,
}: {
  images: (Image & { alt?: string })[];
}) {
  return (
    <Carousel
      gridBreakpoint="none"
      showNavigation={true}
      showDots={true}
      autoplay={false}
      loop={true}
      align="center"
    >
      {images.map((image) => (
        <div className="h-80 w-full">
          <picture>
            {/* WebP */}
            <source
              type="image/webp"
              srcSet={generateSrcSet(image, "webp")}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {/* Fallback */}
            <img
              src={getOptimizedImageUrl(image, 800)}
              srcSet={generateSrcSet(image)}
              sizes="(max-width: 768px) 100vw, 50vw"
              alt={image.alt?.trim() || ""}
              width="800"
              height="800"
              className="object-cover w-full h-full rounded-2xl"
            />
          </picture>
        </div>
      ))}
    </Carousel>
  );
}
