import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";

export function Hero() {
  const name = "Oshan J. Rupasinghe";
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < name.length) {
        setDisplayText(name.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);
      }
    }, 100);

    return () => clearInterval(typingInterval);
  }, []);

  return (
    <section className="min-h-screen flex flex-col justify-center px-6 relative overflow-hidden pt-20">
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-surface text-xs font-mono text-gray-400 mb-4">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            System Online
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-foreground flex items-center flex-wrap">
            <span className="text-accent mr-4">&gt;</span>
            <span className="relative">
              {displayText}
              {isTyping && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-4 h-12 md:h-20 bg-accent ml-1 -mb-2"
                />
              )}
            </span>
          </h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5, duration: 1 }}
            className="text-lg md:text-xl text-gray-400 font-mono max-w-2xl leading-relaxed"
          >
            Full-Stack Developer <span className="text-accent">|</span> Cybersecurity Enthusiast <span className="text-accent">|</span> Electronic Music Producer
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3, duration: 0.8 }}
            className="pt-8 flex flex-wrap gap-4"
          >
            <a 
              href="#projects"
              className="px-6 py-3 bg-foreground text-background font-medium hover:bg-accent hover:text-background transition-all duration-300 flex items-center gap-2"
            >
              View Projects <ChevronRight size={18} />
            </a>
            <a 
              href="/achievements"
              className="px-6 py-3 border border-border text-foreground font-medium hover:border-accent hover:text-accent transition-all duration-300"
            >
              Bug Bounty
            </a>
            <a 
              href="#contact"
              className="px-6 py-3 border border-border text-foreground font-medium hover:border-accent hover:text-accent transition-all duration-300"
            >
              Contact Me
            </a>
          </motion.div>
        </motion.div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/3 h-2/3 bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
    </section>
  );
}
