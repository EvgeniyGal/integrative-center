"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ExternalLink, Landmark, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { SiteLogo } from "@/components/layout/SiteLogo";
import { Ticker } from "@/components/layout/Ticker";
import { Button } from "@/components/ui/button";
import { nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

type HeaderProps = {
  tickerText: string;
};

type NavItem = (typeof nav)[number];

function isNavActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/") return false;
  if (!pathname.startsWith(`${href}/`)) return false;
  // Prefer a more specific nav item when both could match (e.g. Vitamins under Patient Resources).
  return !nav.some(
    (item) =>
      item.href !== href &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`)),
  );
}

function NavItemLink({
  item,
  className,
  onHero,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  className?: string;
  onHero?: boolean;
  pathname?: string;
  onNavigate?: () => void;
}) {
  const external = "external" in item && item.external;

  if (external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        data-analytics="outbound_click"
        className={className}
        onClick={onNavigate}
      >
        {item.label}
      </a>
    );
  }

  const active = pathname ? isNavActive(pathname, item.href) : false;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        className,
        onHero !== undefined &&
          pathname !== undefined &&
          (onHero
            ? active
              ? "text-white"
              : "text-white/70 hover:text-white"
            : active
              ? "text-brand"
              : "text-ink/70 hover:text-ink"),
      )}
    >
      {item.label}
    </Link>
  );
}

function UtilityBar({ onHero }: { onHero: boolean }) {
  return (
    <div
      className={cn(
        "border-b transition-colors duration-500",
        onHero
          ? "border-white/15 bg-white/10"
          : "border-ink/8 bg-stone",
      )}
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-6 lg:px-10">
        <a
          href={site.phoneHref}
          data-analytics="phone_click"
          className={cn(
            "inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.04em] transition-colors",
            onHero
              ? "text-white/85 hover:text-white"
              : "text-ink/75 hover:text-ink",
          )}
        >
          <Landmark
            className={cn(
              "size-3.5 shrink-0",
              onHero ? "text-white/90" : "text-brand",
            )}
            aria-hidden
          />
          <span>{site.phone}</span>
        </a>
        <a
          href={site.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics="portal_click"
          className={cn(
            "inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors",
            onHero
              ? "text-white/85 hover:text-white"
              : "text-ink/75 hover:text-ink",
          )}
        >
          Patient Portal
          <ExternalLink className="size-3 shrink-0 opacity-70" aria-hidden />
        </a>
      </div>
    </div>
  );
}

function HeaderFallback({ tickerText }: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-ivory/90 shadow-[0_1px_0_rgba(28,27,25,0.06)] backdrop-blur-xl">
      <UtilityBar onHero={false} />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-[4.25rem] lg:px-10">
        <Link href="/" className="relative flex items-center">
          <SiteLogo priority />
        </Link>
        <nav className="hidden items-center gap-5 min-[1100px]:flex xl:gap-7">
          {nav.map((item) => (
            <NavItemLink
              key={item.href}
              item={item}
              className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-ink"
            />
          ))}
        </nav>
        <div className="hidden min-[1100px]:block">
          <Button asChild size="sm">
            <Link href="/contact" data-analytics="consult_click">
              Request a consult
            </Link>
          </Button>
        </div>
        <span
          className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink min-[1100px]:hidden"
          aria-hidden
        >
          <Menu className="size-5" />
        </span>
      </div>
      <Ticker visible text={tickerText} />
    </header>
  );
}

function HeaderInner({ tickerText }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const onHero = pathname === "/" && !scrolled;
  const showTicker = pathname !== "/" || scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled || !onHero
          ? "bg-ivory/90 shadow-[0_1px_0_rgba(28,27,25,0.06)] backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <UtilityBar onHero={onHero} />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-[4.25rem] lg:px-10">
        <Link href="/" className="relative flex items-center">
          <SiteLogo inverted={onHero} priority />
        </Link>

        <nav className="hidden items-center gap-5 min-[1100px]:flex xl:gap-7">
          {nav.map((item) => {
            const external = "external" in item && item.external;
            return (
              <NavItemLink
                key={item.href}
                item={item}
                pathname={pathname}
                onHero={onHero}
                className={cn(
                  "text-[11px] font-medium uppercase tracking-[0.22em] transition-colors",
                  external &&
                    (onHero
                      ? "text-white/70 hover:text-white"
                      : "text-ink/70 hover:text-ink"),
                )}
              />
            );
          })}
        </nav>

        <div className="hidden min-[1100px]:block">
          <Button asChild size="sm" variant={onHero ? "inverted" : "default"}>
            <Link href="/contact" data-analytics="consult_click">
              Request a consult
            </Link>
          </Button>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              className={cn(
                "inline-flex size-11 cursor-pointer items-center justify-center rounded-full border min-[1100px]:hidden",
                onHero
                  ? "border-white/30 text-white"
                  : "border-ink/15 text-ink",
              )}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(100%,22rem)] flex-col bg-ivory p-8 shadow-2xl">
              <div className="flex items-center justify-between">
                <Dialog.Title className="font-display text-2xl text-ink">
                  Menu
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-ink/15"
                    aria-label="Close menu"
                  >
                    <X className="size-4" />
                  </button>
                </Dialog.Close>
              </div>
              <nav className="mt-12 flex flex-col gap-6">
                {nav.map((item) => (
                  <NavItemLink
                    key={item.href}
                    item={item}
                    className="font-display text-3xl text-ink"
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3">
                <Button asChild>
                  <Link href="/contact" data-analytics="consult_click">
                    Request a consult
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <a
                    href={site.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-analytics="portal_click"
                  >
                    Patient Portal
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                </Button>
                <a
                  href={site.phoneHref}
                  data-analytics="phone_click"
                  className="inline-flex items-center justify-center gap-2 pt-2 text-sm text-ink/70 transition hover:text-ink"
                >
                  <Landmark className="size-4 text-brand" aria-hidden />
                  {site.phone}
                </a>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      <Ticker visible={showTicker} text={tickerText} />
    </header>
  );
}

export function Header({ tickerText }: HeaderProps) {
  return (
    <Suspense fallback={<HeaderFallback tickerText={tickerText} />}>
      <HeaderInner tickerText={tickerText} />
    </Suspense>
  );
}
