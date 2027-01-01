import Image, { type ImageProps } from "next/image"

// Uploaded images can live on third-party hosts. Keep those direct instead
// of letting the optimizer fetch arbitrary URLs on behalf of the visitor.
export default function ContentImage({ src, unoptimized, ...props }: ImageProps) {
  const external = typeof src === "string" && !/^\/(?!\/)/.test(src)
  return <Image {...props} src={src} unoptimized={external || unoptimized} />
}
