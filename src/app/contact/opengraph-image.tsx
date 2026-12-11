/*
 * Same card as the root. Needed because setting `openGraph` in this route's
 * metadata also drops the image inherited from app/opengraph-image.tsx.
 */
export { default, alt, size, contentType } from "../opengraph-image";
