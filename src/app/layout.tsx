import "./globals.css";

export const metadata = { title: "Fuya | Client work log" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>
    <header><span aria-hidden="true">✓</span> Fuya</header>
    {children}
  </body></html>;
}
