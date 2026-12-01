import Link from "next/link";
import { cn } from "@/lib/utils";

export default function PrefetchLink({
  url,
  name,
  className,
  children,
}: {
  url: string;
  name: string;
  className: string;
  children?: React.ReactNode;
}) {
  const parsedUrl = new URL(url, "http://radar.local");
  return (
    <Link
      href={{ pathname: parsedUrl.pathname, search: parsedUrl.search }}
      className={cn("font-medium", className)}
      prefetch={true}
    >
      {" "}
      {children ?? name}
    </Link>
  );
}
