import { Github, Linkedin, Twitter, Terminal } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-border bg-surface/30 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <Link to="/" className="flex items-center gap-2 text-accent font-mono font-bold">
          <Terminal size={20} />
          <span>oshajr</span>
        </Link>
        
        <div className="text-gray-500 font-mono text-sm text-center md:text-left">
          &copy; {new Date().getFullYear()} Oshan J. Rupasinghe. All rights reserved.
        </div>

        <div className="flex items-center gap-4">
          <a href="#" className="text-gray-400 hover:text-accent transition-colors">
            <Github size={20} />
          </a>
          <a href="#" className="text-gray-400 hover:text-accent transition-colors">
            <Linkedin size={20} />
          </a>
          <a href="#" className="text-gray-400 hover:text-accent transition-colors">
            <Twitter size={20} />
          </a>
        </div>
      </div>
    </footer>
  );
}

