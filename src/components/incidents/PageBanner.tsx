import Link from "next/link";
import type { ReactNode } from "react";

export default function PageBanner({
  crumbs,
  title,
  children,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-pai-navy text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-32 pb-10 md:pb-14">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-white/60 mb-5" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {c.href ? (
                <Link href={c.href} className="hover:text-white transition-colors">
                  {c.label}
                </Link>
              ) : (
                <span className="text-white font-medium">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="font-roboto-slab text-3xl sm:text-4xl font-bold">{title}</h1>
        <div className="w-16 h-1 bg-pai-gold rounded-full mt-4" />
        {children && <div className="mt-5 max-w-3xl text-white/80 leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}
