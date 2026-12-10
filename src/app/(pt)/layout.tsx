import { RootShell } from "@/components/root-shell";
import { siteMetadata } from "@/lib/site";

export const metadata = siteMetadata("pt");

export default function PortugueseLayout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="pt">{children}</RootShell>;
}
