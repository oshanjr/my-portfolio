import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { motion } from "motion/react";
import { ArrowLeft, Terminal, LayoutList, Image as ImageIcon, Globe, ExternalLink, Monitor, Smartphone, RotateCw } from "lucide-react";

function getSafeHttpUrl(rawUrl?: string): string | null {
    if (!rawUrl) return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    try {
        const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
        const parsed = new URL(normalized);
        return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
    } catch {
        return null;
    }
}

export function ProjectSingle() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
    const [previewKey, setPreviewKey] = useState(0);
    const [iframeLoading, setIframeLoading] = useState(true);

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
        const safeLiveUrl = getSafeHttpUrl(project.liveUrl);

    return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!project) {
        const safeLiveUrl = getSafeHttpUrl(project.liveUrl);

    return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <h1 className="text-2xl font-bold font-mono">Project not found</h1>
                <button onClick={() => navigate("/projects")} className="text-accent flex items-center gap-2 hover:underline">
                    <ArrowLeft size={16} /> Back to Projects
                </button>
            </div>
        );
    }

    const safeLiveUrl = getSafeHttpUrl(project.liveUrl);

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
                        {safeLiveUrl && (
                            <a
                                href={safeLiveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent text-background font-bold text-sm hover:opacity-90 transition-opacity shrink-0 self-start md:self-end"
                            >
                                <Globe size={16} />
                                Open Live Site
                                <ExternalLink size={14} />
                            </a>
                        )}
                    </div>

                    <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-p:leading-relaxed mb-16">
                        <h2 className="flex items-center gap-2 text-xl font-bold mb-4 font-mono">
                            <LayoutList className="text-accent" /> Overview
                        </h2>
                        <div className="bg-surface/30 p-8 rounded-2xl border border-border">
                            <p className="whitespace-pre-wrap text-lg">{project.description}</p>
                        </div>
                    </div>

                    {safeLiveUrl && (
                        <div className="mb-16">
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                                <h2 className="flex items-center gap-2 text-xl font-bold font-mono">
                                    <Globe className="text-accent" /> Live Preview
                                </h2>
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center bg-surface border border-border rounded-lg p-1">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewDevice("desktop")}
                                            className={`px-3 py-1.5 rounded-md text-xs font-mono flex items-center gap-1.5 transition-colors ${previewDevice === "desktop" ? "bg-accent text-background font-bold" : "text-gray-400 hover:text-foreground"}`}
                                            title="Desktop view"
                                        >
                                            <Monitor size={14} /> Desktop
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPreviewDevice("mobile")}
                                            className={`px-3 py-1.5 rounded-md text-xs font-mono flex items-center gap-1.5 transition-colors ${previewDevice === "mobile" ? "bg-accent text-background font-bold" : "text-gray-400 hover:text-foreground"}`}
                                            title="Mobile view"
                                        >
                                            <Smartphone size={14} /> Mobile
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIframeLoading(true);
                                            setPreviewKey((k) => k + 1);
                                        }}
                                        className="p-2 bg-surface border border-border rounded-lg text-gray-400 hover:text-accent transition-colors"
                                        title="Reload preview"
                                    >
                                        <RotateCw size={16} />
                                    </button>
                                    <a
                                        href={safeLiveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-2 bg-surface border border-border rounded-lg text-gray-400 hover:text-accent transition-colors"
                                        title="Open in new tab"
                                    >
                                        <ExternalLink size={16} />
                                    </a>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-border bg-surface/50 overflow-hidden">
                                {/* Browser Chrome Bar */}
                                <div className="flex items-center gap-3 px-4 py-3 bg-surface border-b border-border">
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="w-3 h-3 rounded-full bg-red-500/70" />
                                        <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                                        <span className="w-3 h-3 rounded-full bg-green-500/70" />
                                    </div>
                                    <div className="flex-1 bg-background border border-border rounded-md px-3 py-1 text-xs font-mono text-gray-400 truncate">
                                        {safeLiveUrl}
                                    </div>
                                </div>

                                {/* Iframe Viewport */}
                                <div className="bg-background/60 flex justify-center p-0 sm:p-4 relative">
                                    {iframeLoading && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10 pointer-events-none">
                                            <span className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    )}
                                    <iframe
                                        key={previewKey}
                                        src={safeLiveUrl}
                                        title={`${project.title} live preview`}
                                        onLoad={() => setIframeLoading(false)}
                                        className={`bg-white transition-all duration-300 border border-border ${
                                            previewDevice === "mobile"
                                                ? "w-[390px] max-w-full h-[680px] rounded-2xl shadow-2xl"
                                                : "w-full h-[600px] sm:rounded-xl"
                                        }`}
                                        loading="lazy"
                                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                                    />
                                </div>
                            </div>

                            <p className="text-xs font-mono text-gray-500 mt-3">
                                If the preview appears blank, the target site may block embedding (X-Frame-Options / CSP) — click{" "}
                                <a href={safeLiveUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                                    Open Live Site
                                </a>{" "}
                                to view it directly.
                            </p>
                        </div>
                    )}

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
