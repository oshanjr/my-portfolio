import { motion, AnimatePresence } from "motion/react";
import { Terminal, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const navLinks = [
  { to: "/projects", label: "/projects" },
  { to: "/music", label: "/music" },
  { to: "/blog", label: "/blog" },
  { to: "/achievements", label: "/achievements" },
  { to: "/#contact", label: "/contact", isAnchor: true },
];

export function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);

  const contactHref = isHome ? "#contact" : "/#contact";

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="fixed top-0 w-full z-40 bg-background/80 backdrop-blur-md border-b border-border"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-accent font-mono font-bold text-lg">
            <Terminal size={20} />
            <span>oshajr</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 text-sm font-mono text-gray-400">
            <Link to="/projects" className="hover:text-accent transition-colors">/projects</Link>
            <Link to="/music" className="hover:text-accent transition-colors">/music</Link>
            <Link to="/blog" className="hover:text-accent transition-colors">/blog</Link>
            <Link to="/achievements" className="hover:text-accent transition-colors">/achievements</Link>
            <a href={contactHref} className="hover:text-accent transition-colors">/contact</a>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            id="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg border border-border text-gray-400 hover:text-accent hover:border-accent transition-all duration-200"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed top-16 left-0 w-full z-30 bg-background/95 backdrop-blur-lg border-b border-border md:hidden"
          >
            <div className="flex flex-col px-6 py-4 gap-1">
              {navLinks.map((link) => (
                link.isAnchor ? (
                  <a
                    key={link.label}
                    href={contactHref}
                    onClick={() => setMenuOpen(false)}
                    className="font-mono text-sm text-gray-400 hover:text-accent py-3 px-4 rounded-lg hover:bg-accent/10 transition-all duration-200"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={`font-mono text-sm py-3 px-4 rounded-lg hover:bg-accent/10 transition-all duration-200 ${
                      location.pathname === link.to
                        ? "text-accent bg-accent/10"
                        : "text-gray-400 hover:text-accent"
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay to close menu when clicking outside */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-20 md:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
