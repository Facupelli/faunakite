import type { TiendaNubeProduct } from "../../modules/store/tiendanube/types";
import { ProductCard } from "./carousel-product-card";
import Carousel from "../embla-carousel";

export default function TiendaNubeCarousel({
  products,
}: {
  products: TiendaNubeProduct[] | null;
}) {
  const cards = (products ?? []).map((product) => (
    <ProductCard key={product.id} product={product} />
  ));

  // Each card spans two tracks, so short rows can shift by half a card slot.
  const firstCardOffset =
    cards.length === 1
      ? "[&>:first-child]:col-start-3"
      : cards.length === 2
        ? "[&>:first-child]:col-start-2"
        : "";

  return (
    <>
      <div className="md:hidden">
        <Carousel gridBreakpoint="none">{cards}</Carousel>
      </div>
      <div
        className={`hidden grid-cols-6 place-items-center gap-6 *:col-span-2 md:grid ${firstCardOffset}`}
      >
        {cards}
      </div>
    </>
  );
}
