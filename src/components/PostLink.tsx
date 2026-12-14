import type { ReactNode } from "react";

// Request the static HTML directly because nested RSC prefetch paths return 404.
export function PostLink({
  slug,
  children,
  className,
}: {
  slug?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a className={className} href={slug ? `/posts/${slug}/` : "/posts/"}>
      {children}
    </a>
  );
}
