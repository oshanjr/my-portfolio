import { motion } from "motion/react";
import { Smartphone, ShoppingCart, ShieldAlert, ArrowUpRight, Terminal } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

const iconMap: Record<string, any> = {
  Smartphone: <Smartphone className="w-8 h-8 text-accent" />,
  ShoppingCart: <ShoppingCart className="w-8 h-8 text-accent" />,
  ShieldAlert: <ShieldAlert className="w-8 h-8 text-accent" />,
  Terminal: <Terminal className="w-8 h-8 text-accent" />
};

import { useNavigate } from "react-router-dom";

export function BentoGrid() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, "projects"), orderBy("order"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "projects")
    );

    return () => unsubscribe();
  }, []);

  return (
    <section id="projects" className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            <span className="text-accent">/</span> Selected Works
          </h2>
          <p className="text-gray-400 font-mono max-w-2xl">
            A collection of my recent projects ranging from mobile applications to secure web platforms.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
            {projects.map((project, index) => (
              <motion.div
                key={project.id || index}
                onClick={() => navigate(`/projects/${project.id}`)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`cursor-pointer group relative rounded-2xl border p-8 flex flex-col justify-between overflow-hidden transition-all duration-500 ${project.className}`}
              >
                {/* Hover gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-accent/0 via-accent/5 to-accent/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {project.imageUrl && (
                  <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none">
                    <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-background/60" />
                  </div>
                )}

                <div className="flex justify-between items-start z-10">
                  <div className="p-3 bg-background/50 rounded-xl backdrop-blur-sm border border-border">
                    {iconMap[project.icon] || <Terminal className="w-8 h-8 text-accent" />}
                  </div>
                  <div className="flex items-center gap-2">
                    {project.liveUrl && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-accent/10 border border-accent/30 text-accent">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        Live
                      </span>
                    )}
                    <ArrowUpRight className="w-6 h-6 text-gray-500 group-hover:text-accent transition-colors duration-300" />
                  </div>
                </div>

                <div className="z-10 mt-auto">
                  <h3 className="text-2xl font-bold mb-3 group-hover:text-accent transition-colors duration-300">
                    {project.title}
                  </h3>
                  <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.tags?.map((tag: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 text-xs font-mono bg-background border border-border rounded-full text-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
