import { QueryProvider } from "@/providers/query-provider";

export default function ClientsLayout({ children }: { children: React.ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
