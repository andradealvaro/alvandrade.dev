import { RootShell } from "@/components/root-shell";
import { siteMetadata } from "@/lib/site";

export const metadata = siteMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
