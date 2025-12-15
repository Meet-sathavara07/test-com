import type { Metadata } from "next";
import KudoLibrary from "./Library";
import { openGraphMetaData, twitterMetaData } from "@/app/shared-metadata";

export const metadata: Metadata = {
  title: 'Kudo Library',
  description: 'Pick image for send kudo and find inspiration.',
  openGraph: {
    ...openGraphMetaData,
    title: "Kudo Library",
    description: "Pick image for send kudo and find inspiration.",
  },
  twitter: {
    ...twitterMetaData,
    title: "Kudo Library",
    description: "Pick image for send kudo and find inspiration.",
  },
}


export default function KudoLibraryPage() {
  return <KudoLibrary />;
}
