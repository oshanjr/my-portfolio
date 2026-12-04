"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Shield, Trophy, Target, Activity, Star, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface IntigritiProfile {
  userName: string;
  reputation: number;
  rank: number;
  streak: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  rejectedSubmissions: number;
  validSubmissionRatio: number;
  skills: string[];
  topContributions: {
    programName: string;
    companyHandle: string;
  }[];
}

export default function Achievements() {
  const [profile, setProfile] = useState<IntigritiProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const targetUrl = "https://app.intigriti.com/api/user/public/profile/oshanjr";
      const proxies = [
        targetUrl, // Try direct first
        `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`,
        `https://api.codetabs.com/v1/proxy?quest=${targetUrl}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`
      ];

      let data = null;
      let lastError = null;

      for (const url of proxies) {
        try {
          const response = await fetch(url);
          if (response.ok) {
            data = await response.json();
            break; // Success, exit loop
          }
        } catch (e) {
          lastError = e;
          // Continue to next proxy
        }
      }

      if (data) {
        setProfile(data);
        setLoading(false);
      } else {
        // If all direct/raw proxies failed, try allorigins with JSON wrapper
        try {
          const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`;
          const response = await fetch(proxyUrl);
          if (response.ok) {
            const proxyData = await response.json();
            if (proxyData.contents) {
              data = JSON.parse(proxyData.contents);
              setProfile(data);
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          lastError = e;
        }
        
        console.error("Error fetching Intigriti profile:", lastError);
        setError("Failed to load Intigriti achievements.");
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-bold font-mono tracking-tight text-gray-100 mb-4">
          <span className="text-accent">/</span>achievements
        </h1>
        <p className="text-gray-400 font-mono max-w-2xl">
          Bug bounty hunting and security research achievements on Intigriti.
        </p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 font-mono">{error}</p>
        </div>
      ) : profile ? (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={<Trophy className="w-6 h-6 text-yellow-400" />}
              label="Global Rank"
              value={`#${profile.rank}`}
            />
            <StatCard
              icon={<Star className="w-6 h-6 text-accent" />}
              label="Reputation"
              value={profile.reputation.toString()}
            />
            <StatCard
              icon={<Activity className="w-6 h-6 text-green-400" />}
              label="Current Streak"
              value={`${profile.streak} days`}
            />
            <StatCard
              icon={<Target className="w-6 h-6 text-blue-400" />}
              label="Valid Ratio"
              value={`${profile.validSubmissionRatio}%`}
            />
          </div>

          {/* Submissions & Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <h2 className="text-xl font-bold font-mono text-gray-100 mb-6 flex items-center gap-2">
                <Shield className="w-5 h-5 text-accent" />
                Submissions Overview
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-background/50 rounded-lg border border-border/50">
                  <span className="text-gray-400 font-mono">Total Submissions</span>
                  <span className="text-2xl font-bold text-gray-100">{profile.totalSubmissions}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-background/50 rounded-lg border border-border/50">
                  <span className="flex items-center gap-2 text-gray-400 font-mono">
                    <CheckCircle className="w-4 h-4 text-green-400" /> Accepted
                  </span>
                  <span className="text-2xl font-bold text-green-400">{profile.acceptedSubmissions}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-background/50 rounded-lg border border-border/50">
                  <span className="flex items-center gap-2 text-gray-400 font-mono">
                    <XCircle className="w-4 h-4 text-red-400" /> Rejected
                  </span>
                  <span className="text-2xl font-bold text-red-400">{profile.rejectedSubmissions}</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <h2 className="text-xl font-bold font-mono text-gray-100 mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" />
                Top Skills
              </h2>
              <div className="flex flex-wrap gap-3">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-full font-mono text-sm"
                  >
                    {skill.replace(/_/g, " ")}
                  </span>
                ))}
                {profile.skills.length === 0 && (
                  <span className="text-gray-500 font-mono italic">No skills listed yet.</span>
                )}
              </div>

              {profile.topContributions.length > 0 && (
                <>
                  <h2 className="text-xl font-bold font-mono text-gray-100 mt-8 mb-6 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-accent" />
                    Top Contributions
                  </h2>
                  <div className="space-y-3">
                    {profile.topContributions.map((contrib, idx) => (
                      <div key={idx} className="p-4 bg-background/50 rounded-lg border border-border/50 flex items-center justify-between">
                        <span className="font-mono text-gray-200">{contrib.programName}</span>
                        <span className="text-xs font-mono text-gray-500 uppercase px-2 py-1 bg-gray-800 rounded">
                          {contrib.companyHandle}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </div>
          
          <div className="text-center mt-12">
            <a 
              href={`https://app.intigriti.com/profile/${profile.userName}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-background font-mono font-bold rounded-lg hover:bg-accent/90 transition-colors"
            >
              View Full Profile on Intigriti
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-card border border-border rounded-xl p-6 flex flex-col items-center text-center hover:border-accent/50 transition-colors"
    >
      <div className="p-3 bg-background rounded-full mb-4 border border-border">
        {icon}
      </div>
      <h3 className="text-gray-400 font-mono text-sm mb-1">{label}</h3>
      <p className="text-3xl font-bold text-gray-100">{value}</p>
    </motion.div>
  );
}
