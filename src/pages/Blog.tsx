import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy, where } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";

export function Blog() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "blogs"),
      where("published", "==", true),
      orderBy("date", "desc")
    );
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setBlogs(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, "blogs");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen pt-32 pb-24 px-6 relative">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            <span className="text-accent">/</span> Transmissions
          </h1>
          <p className="text-gray-400 font-mono text-lg max-w-2xl">
            Thoughts, tutorials, and updates from the intersection of code, music, and cybersecurity.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {blogs.map((blog, index) => (
              <motion.article
                key={blog.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-surface/50 border border-border rounded-2xl p-8 hover:bg-surface transition-colors duration-300"
              >
                <div className="flex items-center gap-2 text-sm text-gray-500 font-mono mb-4">
                  <Calendar size={14} />
                  <time dateTime={blog.date}>{new Date(blog.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                </div>
                
                <h2 className="text-2xl font-bold mb-4 group-hover:text-accent transition-colors">
                  <Link to={`/blog/${blog.id}`} className="before:absolute before:inset-0">
                    {blog.title}
                  </Link>
                </h2>
                
                <p className="text-gray-400 mb-6 line-clamp-3">
                  {blog.summary}
                </p>
                
                <div className="flex items-center text-accent font-mono text-sm font-medium">
                  Read Article <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.article>
            ))}
            
            {blogs.length === 0 && (
              <div className="text-center py-20 text-gray-500 font-mono border border-dashed border-border rounded-2xl">
                No transmissions found. Check back later.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
