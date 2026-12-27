export default function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-xl border border-fd-border bg-fd-secondary px-4 py-1 text-center font-medium text-fd-secondary-foreground">
      {label}
    </span>
  );
}
