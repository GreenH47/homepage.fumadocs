export default function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-xl bg-gray-200 px-5 py-1 font-medium text-gray-600 dark:bg-fd-muted dark:text-fd-muted-foreground">
      {label}
    </span>
  );
}
