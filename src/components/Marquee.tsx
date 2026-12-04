"use client";

import { motion } from "motion/react";

const technologies = [
  "Next.js", "PHP", "Java", "Android", "React", "Tailwind CSS",
  "Node.js", "TypeScript", "Framer Motion", "MySQL", "MongoDB"
];

export function Marquee() {
  return (
    <div className="py-12 border-y border-border bg-surface/50 overflow-hidden relative flex items-center">
      <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      
      <motion.div
        className="flex whitespace-nowrap gap-16 px-8"
        animate={{ x: [0, -1035] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 20,
        }}
      >
        {[...technologies, ...technologies].map((tech, index) => (
          <div 
            key={index} 
            className="text-xl md:text-3xl font-bold text-gray-600 uppercase tracking-widest hover:text-accent transition-colors duration-300 cursor-default"
          >
            {tech}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
