import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Container from "./Container";
import Button from "../ui/Button";
import Logo from "../ui/Logo";

const links = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Activities", href: "/activities" },
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" onClick={closeMenu}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button as={Link} to="/login" variant="ghost">
            Sign in
          </Button>
          <Button as={Link} to="/activities" variant="ghost">
            Explore activities
          </Button>
          <Button as={Link} to="/register">
            Get started
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span>{open ? "Close" : "Menu"}</span>
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              <Button
                as={Link}
                to="/activities"
                variant="ghost"
                onClick={closeMenu}
              >
                Explore activities
              </Button>
              <Button
                as={Link}
                to="/login"
                variant="outline"
                onClick={closeMenu}
              >
                Sign in
              </Button>
              <Button as={Link} to="/register" onClick={closeMenu}>
                Get started
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
