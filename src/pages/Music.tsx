import { motion } from "motion/react";
import { Play, Disc3, Headphones, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

export function Music() {
  const [releases, setReleases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "releases"), orderBy("order"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setReleases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.GET, "releases")
    );

    return () => unsubscribe();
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
            <span className="text-accent">/</span> Sonic Architecture
          </h1>
          <p className="text-gray-400 font-mono max-w-2xl text-lg">
            My complete discography. Exploring the intersection of human emotion and machine precision through Techno and Future Rave.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {releases.map((release, index) => (
              <motion.div
                key={release.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-surface/50 border border-border rounded-2xl p-6 hover:border-accent/50 transition-colors duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent/0 via-accent/5 to-accent/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                
                <div className="flex flex-col gap-6 relative z-10">
                  <div className="flex flex-col sm:flex-row gap-6">
                    <div className={`w-full sm:w-40 h-40 rounded-xl ${release.cover} border border-border flex items-center justify-center relative overflow-hidden group-hover:border-accent transition-colors duration-500 shrink-0`}>
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                      <Disc3 className="w-12 h-12 text-white/50 group-hover:text-accent transition-colors duration-500 relative z-10" />
                    </div>
                    
                    <div className="flex flex-col justify-center flex-grow">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-accent px-2 py-1 bg-accent/10 rounded-full border border-accent/20">
                          {release.type}
                        </span>
                        <span className="text-xs font-mono text-gray-500 flex items-center gap-1">
                          <Calendar size={12} /> {release.date}
                        </span>
                      </div>
                      
                      <h3 className="text-2xl font-bold mb-2 group-hover:text-accent transition-colors duration-300">
                        {release.title}
                      </h3>
                      
                      <div className="flex items-center gap-4 text-sm font-mono text-gray-400 mt-auto">
                        <span className="flex items-center gap-1">
                          <Disc3 size={14} /> {release.genre}
                        </span>
                        <span className="flex items-center gap-1">
                          <Headphones size={14} /> {release.duration}
                        </span>
                      </div>
                    </div>
                  </div>

                  {release.soundcloudUrl && (
                    <div className="w-full rounded-xl overflow-hidden border border-border">
                      <iframe
                        width="100%"
                        height="166"
                        scrolling="no"
                        frameBorder="no"
                        allow="autoplay"
                        src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(release.soundcloudUrl)}&color=%23ccff00&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true`}
                      ></iframe>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
