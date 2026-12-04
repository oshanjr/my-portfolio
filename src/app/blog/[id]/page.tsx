"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function BlogPostPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!id) return;
      try {
        const res = await fetch(`/api/blogs/${id}`);
        if (!res.ok) {
          setError(true);
        } else {
          const data = await res.json();
          setBlog(data);
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen pt-32 px-6 text-center">
        <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
        <p className="text-gray-400 mb-8 font-mono">The transmission you are looking for does not exist.</p>
        <Link href="/blog" className="inline-flex items-center gap-2 text-accent hover:underline font-mono">
          <ArrowLeft size={16} /> Back to Transmissions
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 relative">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      
      <article className="max-w-3xl mx-auto relative z-10">
        <Link href="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-accent transition-colors font-mono text-sm mb-12">
          <ArrowLeft size={16} /> Back to Transmissions
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center gap-2 text-sm text-accent font-mono mb-6">
            <Calendar size={14} />
            <time dateTime={blog.date}>{new Date(blog.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8 leading-tight">
            {blog.title}
          </h1>
          
          <div className="prose prose-invert prose-accent max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {blog.content}
            </ReactMarkdown>
          </div>
        </motion.div>
      </article>
    </div>
  );
}
