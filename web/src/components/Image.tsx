import ImageNext, { type ImageProps } from "next/image";

/** Image du site. Ajoute le dossier de publication quand le site n’est pas à la racine (GitHub Pages : /Lisungi). */
export default function Image({ src, alt, ...reste }: Omit<ImageProps, "src"> & { src: string }) {
  return <ImageNext src={src.startsWith("/") ? `${process.env.NEXT_PUBLIC_DOSSIER ?? ""}${src}` : src} alt={alt} {...reste} />;
}
