import { Brand } from "@/components/layout/brand";

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="px-[5%] py-6"><Brand /></header>
      {children}
    </>
  );
}
