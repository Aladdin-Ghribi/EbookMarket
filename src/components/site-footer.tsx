export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-ink/10 bg-paper">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-ink/70">
        <p className="font-semibold text-ink">Refund policy</p>
        <p>
          Refunds are available within 14 days of purchase for un-downloaded
          items. Contact support with your order email for assistance.
        </p>
        <p>
          By completing checkout you agree to our terms of sale and that digital
          items are for personal use only.
        </p>
        <p className="text-xs text-ink/50">© 2026 Ebook Market Studio.</p>
      </div>
    </footer>
  );
}
