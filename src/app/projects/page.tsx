"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Smartphone, ShoppingCart, ShieldAlert, Terminal, ArrowUpRight } from "lucide-react";

const iconMap: Record<string, any> = {
    Smartphone: <Smartphone className="w-8 h-8 text-accent" />,
    ShoppingCart: <ShoppingCart className="w-8 h-8 text-accent" />,
    ShieldAlert: <ShieldAlert className="w-8 h-8 text-accent" />,
    Terminal: <Terminal className="w-8 h-8 text-accent" />
};

export default function ProjectsPage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch("/api/projects");
                if (res.ok) {
                    const data = await res.json();
                    setProjects(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    return (
        <div className="pt-32 pb-24 px-6 min-h-screen relative z-10">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="mb-16"
                >
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
                        <span className="text-accent">/</span> Project Archive
                    </h1>
                    <p className="text-gray-400 font-mono max-w-2xl text-lg">
                        A comprehensive collection of my engineering work, ranging from scalable web applications to polished user interfaces.
                    </p>
                </motion.div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <span className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[300px]">
                        {projects.map((project, index) => (
                            <motion.div
                                key={project.id || index}
                                onClick={() => router.push(`/projects/${project.id}`)}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="cursor-pointer group relative rounded-2xl border p-8 flex flex-col justify-between overflow-hidden transition-all duration-500 bg-surface/50 hover:border-accent/50"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-accent/0 via-accent/5 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                {(project.image_url || project.imageUrl) && (
                                    <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none">
                                        <img src={project.image_url || project.imageUrl} alt={project.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                        <div className="absolute inset-0 bg-background/60" />
                                    </div>
                                )}

                                <div className="flex justify-between items-start z-10">
                                    <div className="p-3 bg-background/80 rounded-xl backdrop-blur-sm border border-border">
                                        {iconMap[project.icon] || <Terminal className="w-8 h-8 text-accent" />}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {(project.live_url || project.liveUrl) && (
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
                                                className="px-3 py-1 text-xs font-mono bg-background/80 border border-border rounded-full text-gray-300"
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
        </div>
    );
}
