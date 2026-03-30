import { motion } from "motion/react";
import { Terminal } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function Navbar() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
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
        <div className="hidden md:flex items-center gap-8 text-sm font-mono text-gray-400">
          <a href={isHome ? "#projects" : "/#projects"} className="hover:text-accent transition-colors">/projects</a>
          <Link to="/music" className="hover:text-accent transition-colors">/music</Link>
          <Link to="/blog" className="hover:text-accent transition-colors">/blog</Link>
          <Link to="/achievements" className="hover:text-accent transition-colors">/achievements</Link>
          <a href={isHome ? "#contact" : "/#contact"} className="hover:text-accent transition-colors">/contact</a>
        </div>
      </div>
    </motion.nav>
  );
}

