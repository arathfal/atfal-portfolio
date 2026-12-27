export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-header py-6 text-ink-secondary">
      <div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">&copy; {year} Atfal. All rights reserved.</p>
        <p className="island-kicker m-0">Built with Love</p>
      </div>
    </footer>
  )
}
