export function PageHeading({ title }: { title: string }) {
  return (
    <header>
      <p className="text-xs font-bold tracking-widest text-primary uppercase">Client work log</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
    </header>
  );
}
