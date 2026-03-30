import { motion } from "motion/react";
import { Play, Disc3, Headphones } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

export function MusicSection() {
  const [latestRelease, setLatestRelease] = useState<any>(null);

  useEffect(() => {
    const q = query(collection(db, "releases"), orderBy("order"), limit(1));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          setLatestRelease({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, "releases")
    );

    return () => unsubscribe();
  }, []);

  return (
    <section id="music" className="py-24 px-6 relative overflow-hidden bg-surface/30 border-y border-border">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                <span className="text-accent">/</span> Sonic Architecture
              </h2>
              <p className="text-gray-400 font-mono text-lg leading-relaxed">
                When I'm not writing code, I'm producing electronic music. 
                Specializing in Techno and Future Rave, I blend deep basslines 
                with atmospheric synths to create immersive auditory experiences.
              </p>
            </div>

            <div className="flex gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-background/50 text-sm font-mono">
                <Headphones size={16} className="text-accent" />
                <span>Techno</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-background/50 text-sm font-mono">
                <Disc3 size={16} className="text-accent" />
                <span>Future Rave</span>
              </div>
            </div>

            <Link 
              to="/music"
              className="inline-flex items-center gap-2 px-6 py-3 mt-8 bg-foreground text-background font-medium hover:bg-accent hover:text-background transition-all duration-300"
            >
              View All Releases
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-accent to-blue-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
            
            <div className="relative bg-background/80 backdrop-blur-xl border border-border rounded-3xl p-8 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-10 -mt-10" />
              
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full ${latestRelease?.cover || 'bg-surface'} border border-border flex items-center justify-center group-hover:border-accent transition-colors duration-500`}>
                    <Disc3 className="w-6 h-6 text-foreground group-hover:text-accent transition-colors duration-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl">{latestRelease ? latestRelease.title : "Loading..."}</h4>
                    <p className="text-gray-400 font-mono text-sm">Latest Release</p>
                  </div>
                </div>
                <div className="flex gap-1 items-end h-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [10, 30, 10] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        delay: i * 0.2,
                        ease: "easeInOut",
                      }}
                      className="w-1 bg-accent/50 rounded-full"
                    />
                  ))}
                </div>
              </div>

              {latestRelease?.soundcloudUrl ? (
                <div className="w-full rounded-xl overflow-hidden border border-border relative z-10">
                  <iframe
                    width="100%"
                    height="166"
                    scrolling="no"
                    frameBorder="no"
                    allow="autoplay"
                    src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(latestRelease.soundcloudUrl)}&color=%23ccff00&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true`}
                  ></iframe>
                </div>
              ) : (
                <div className="space-y-4 relative z-10">
                  <div className="h-2 bg-surface rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: "0%" }}
                      whileInView={{ width: "45%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-accent/50 to-accent rounded-full relative"
                    >
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(204,255,0,0.8)]" />
                    </motion.div>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-gray-500">
                    <span>2:14</span>
                    <span>{latestRelease ? latestRelease.duration : "0:00"}</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
