import type { Metadata } from 'next'
import KudoRecipients from './Recipients';
import { openGraphMetaData, twitterMetaData } from "@/app/shared-metadata";

export const metadata: Metadata = {
  title: 'Kudo Recipients',
  description: 'Celebrate the most recognized individuals in Cheer Champion.',
  openGraph: {
    ...openGraphMetaData,
    title: "Kudo Recipients",
    description: "Celebrate the most recognized individuals in Cheer Champion.",
  },
  twitter: {
    ...twitterMetaData,
    title: "Kudo Recipients",
    description: "Celebrate the most recognized individuals in Cheer Champion.",
  },
}

export default function KudoRecipientsPage() {
  return (
    <KudoRecipients/>
  );
}
