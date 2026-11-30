import {
  SoftwareDownloadsPage,
  softwareDownloadsTitle,
  softwareDownloadsDescription,
} from "@/features/content/components/software-downloads-page";
import { getSiteUrl } from "@/lib/site-url";

export const metadata = {
  title: softwareDownloadsTitle,
  description: softwareDownloadsDescription,
  alternates: { canonical: getSiteUrl("/software") },
};

export default function Page() {
  return <SoftwareDownloadsPage />;
}
