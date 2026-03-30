import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion } from "motion/react";
import { ArrowLeft, Terminal, LayoutList, Image as ImageIcon } from "lucide-react";

export function ProjectSingle() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProject = async () => {
            if (!id) return;
            try {
                const docRef = doc(db, "projects", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProject({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.error("No such project!");
                }
            } catch (error) {
                console.error("Error fetching project:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProject();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <h1 className="text-2xl font-bold font-mono">Project not found</h1>
                <button onClick={() => navigate("/projects")} className="text-accent flex items-center gap-2 hover:underline">
                    <ArrowLeft size={16} /> Back to Projects
                </button>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-24 px-6 min-h-screen relative z-10">
            <div className="max-w-4xl mx-auto">
                <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate("/projects")}
                    className="flex items-center gap-2 text-gray-400 hover:text-accent transition-colors font-mono text-sm mb-12 group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Projects
                </motion.button>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    {project.imageUrl && (
                        <div className="w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-12 border border-border relative">
                            <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                        <div>
                            <div className="flex items-center gap-4 mb-4">
                                <span className="p-3 bg-surface border border-border rounded-xl text-accent">
                                    <Terminal size={24} />
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {project.tags?.map((tag: string, i: number) => (
                                        <span key={i} className="px-3 py-1 text-xs font-mono bg-surface border border-border rounded-full text-accent">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{project.title}</h1>
                        </div>
                    </div>

                    <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-p:leading-relaxed mb-16">
                        <h2 className="flex items-center gap-2 text-xl font-bold mb-4 font-mono">
                            <LayoutList className="text-accent" /> Overview
                        </h2>
                        <div className="bg-surface/30 p-8 rounded-2xl border border-border">
                            <p className="whitespace-pre-wrap text-lg">{project.description}</p>
                        </div>
                    </div>

                    {project.screenshots && project.screenshots.length > 0 && (
                        <div className="mt-16">
                            <h2 className="flex items-center gap-2 text-xl font-bold mb-6 font-mono">
                                <ImageIcon className="text-accent" /> Gallery
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {project.screenshots.map((screenshot: string, index: number) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        className="rounded-xl overflow-hidden border border-border"
                                    >
                                        <img src={screenshot} alt={`${project.title} screenshot ${index + 1}`} className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
