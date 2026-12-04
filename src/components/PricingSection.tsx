"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Minus } from "lucide-react";

const socialMediaTiers = [
  {
    name: "BASIC",
    price: "7,000",
    period: "/mo",
    description: "Entry-level presence on the two fastest-growing platforms.",
    platforms: [
      { name: "Facebook", color: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
      { name: "TikTok", color: "text-purple-400 bg-purple-400/10 border-purple-400/20" }
    ],
    features: [
      { name: "8 Facebook posts / month", included: true },
      { name: "4 TikTok videos / month", included: true },
      { name: "Caption writing & hashtags", included: true },
      { name: "Post scheduling", included: true },
      { name: "Instagram Reels", included: false },
      { name: "Stories", included: false },
      { name: "Community management", included: false },
      { name: "Monthly report", included: false }
    ],
    highlight: false,
    buttonText: "Get started"
  },
  {
    name: "STANDARD",
    price: "14,000",
    period: "/mo",
    description: "Multi-platform growth with content that drives real results.",
    platforms: [
      { name: "Facebook", color: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
      { name: "TikTok", color: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
      { name: "Instagram", color: "text-orange-400 bg-orange-400/10 border-orange-400/20" }
    ],
    features: [
      { name: "15 Facebook posts / month", included: true },
      { name: "8 TikTok videos / month", included: true },
      { name: "8 Instagram Reels / month", included: true },
      { name: "Caption writing & hashtags", included: true },
      { name: "Post scheduling", included: true },
      { name: "Weekly stories", included: true },
      { name: "Basic comment management", included: true },
      { name: "Monthly report", included: false }
    ],
    highlight: true,
    badge: "Most popular",
    buttonText: "Get started"
  },
  {
    name: "PREMIUM",
    price: "22,000",
    period: "/mo",
    description: "Full-service management across every platform. Maximum reach.",
    platforms: [
      { name: "Facebook", color: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
      { name: "TikTok", color: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
      { name: "Instagram", color: "text-orange-400 bg-orange-400/10 border-orange-400/20" },
      { name: "YouTube Shorts", color: "text-red-400 bg-red-400/10 border-red-400/20" }
    ],
    features: [
      { name: "20+ posts across all platforms", included: true },
      { name: "TikTok, Reels & YouTube Shorts", included: true },
      { name: "Caption writing & hashtags", included: true },
      { name: "Post scheduling", included: true },
      { name: "Daily stories", included: true },
      { name: "Full community management", included: true },
      { name: "Monthly performance report", included: true },
      { name: "Paid ads management (budget extra)", included: true }
    ],
    highlight: false,
    buttonText: "Get started"
  }
];

const webDevTiers = [
  {
    name: "ESSENTIAL",
    price: "70,000",
    originalPrice: "100,000",
    period: "",
    description: "Perfect for establishing your digital presence with a modern, responsive single-page application.",
    platforms: [
      { name: "React", color: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20" },
      { name: "Tailwind", color: "text-teal-400 bg-teal-400/10 border-teal-400/20" }
    ],
    features: [
      { name: "Custom UI/UX Design", included: true },
      { name: "Mobile Responsive", included: true },
      { name: "Contact Form Integration", included: true },
      { name: "Basic SEO Setup", included: true },
      { name: "1 Month Free Support", included: true },
      { name: "User Authentication", included: false },
      { name: "Custom Database", included: false },
      { name: "Advanced Admin Panel", included: false }
    ],
    highlight: false,
    buttonText: "Schedule consultation"
  },
  {
    name: "PROFESSIONAL",
    price: "150,000",
    period: "",
    description: "Full-stack web application with dynamic data, authentication, and a scalable architecture.",
    platforms: [
      { name: "React / Next.js", color: "text-gray-200 bg-gray-400/10 border-gray-400/20" },
      { name: "TypeScript", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
      { name: "Database", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20" }
    ],
    features: [
      { name: "Custom UI/UX Design", included: true },
      { name: "Mobile Responsive", included: true },
      { name: "User Authentication", included: true },
      { name: "Custom Database Setup", included: true },
      { name: "Basic Admin Dashboard", included: true },
      { name: "Advanced SEO Optimization", included: true },
      { name: "3 Months Free Support", included: true },
      { name: "Complex Third-party APIs", included: false }
    ],
    highlight: true,
    badge: "Most popular",
    buttonText: "Schedule consultation"
  },
  {
    name: "ENTERPRISE",
    price: "Custom",
    period: "",
    description: "Complex, high-performance web applications tailored to your specific business workflows and scale.",
    platforms: [
      { name: "Any Tech Stack", color: "text-gray-200 bg-gray-400/10 border-gray-400/20" },
      { name: "Node.js", color: "text-green-500 bg-green-500/10 border-green-500/20" },
      { name: "Cloud Config", color: "text-orange-500 bg-orange-500/10 border-orange-500/20" }
    ],
    features: [
      { name: "Everything in Professional", included: true },
      { name: "Complex Third-party APIs", included: true },
      { name: "Advanced Admin Panel", included: true },
      { name: "High Availability Setup", included: true },
      { name: "CI/CD Pipeline", included: true },
      { name: "E-commerce Integration", included: true },
      { name: "Dedicated Priority Support", included: true },
      { name: "Performance SLAs", included: true }
    ],
    highlight: false,
    buttonText: "Get a custom quote"
  }
];

export function PricingSection() {
  const [activeTab, setActiveTab] = useState<"social" | "web">("web");

  const currentTiers = activeTab === "social" ? socialMediaTiers : webDevTiers;

  return (
    <section id="pricing" className="py-24 px-6 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            <span className="text-accent">/</span> Pricing Plans
          </h2>
          <p className="text-gray-400 font-mono text-lg max-w-2xl mx-auto">
            Choose the right plan to establish and grow your digital footprint
          </p>

          <div className="flex justify-center mt-8">
            <div className="bg-surface p-1 rounded-xl border border-border inline-flex">
              <button
                onClick={() => setActiveTab("social")}
                className={`px-6 py-2 rounded-lg font-mono text-sm transition-colors duration-300 ${
                  activeTab === "social" ? "bg-accent text-background font-bold" : "text-gray-400 hover:text-foreground"
                }`}
              >
                Social Media
              </button>
              <button
                onClick={() => setActiveTab("web")}
                className={`px-6 py-2 rounded-lg font-mono text-sm transition-colors duration-300 ${
                  activeTab === "web" ? "bg-accent text-background font-bold" : "text-gray-400 hover:text-foreground"
                }`}
              >
                Web Development
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <AnimatePresence mode="wait">
            {currentTiers.map((tier, index) => (
              <motion.div
                key={`${activeTab}-${tier.name}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative rounded-3xl p-8 bg-[#18181b] border ${
                  tier.highlight ? "border-accent shadow-[0_0_30px_rgba(204,255,0,0.15)]" : "border-border"
                } flex flex-col h-full`}
              >
                {tier.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-background px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
                    {tier.badge}
                  </div>
                )}

                <div className="mb-8">
                  <h3 className="text-sm font-bold text-gray-400 tracking-widest uppercase mb-4">{tier.name}</h3>
                  <div className="flex items-baseline gap-1 mb-4 flex-wrap">
                    {tier.price !== "Custom" && (
                      <span className="text-sm text-gray-400">Rs.</span>
                    )}
                    {"originalPrice" in tier && typeof tier.originalPrice === "string" && tier.originalPrice && (
                      <span className="line-through text-gray-500 text-2xl mr-2">
                        {tier.originalPrice}
                      </span>
                    )}
                    <span className="text-5xl font-bold">{tier.price}</span>
                    {tier.period && (
                      <span className="text-sm text-gray-400">{tier.period}</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm min-h-[40px] leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {tier.platforms.map((platform) => (
                    <span
                      key={platform.name}
                      className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${platform.color}`}
                    >
                      {platform.name}
                    </span>
                  ))}
                </div>

                <div className="space-y-4 mb-8 flex-grow">
                  {tier.features.map((feature, i) => (
                    <div key={i} className={`flex items-start gap-3 text-sm ${feature.included ? "text-gray-200" : "text-gray-600"}`}>
                      {feature.included ? (
                        <Check className="w-5 h-5 text-green-500 shrink-0" strokeWidth={3} />
                      ) : (
                        <Minus className="w-5 h-5 text-gray-700 shrink-0" strokeWidth={3} />
                      )}
                      <span className="leading-tight pt-0.5">{feature.name}</span>
                    </div>
                  ))}
                </div>

                <a
                  href={`https://wa.me/94782964599?text=${encodeURIComponent(`Hi! I'm interested in the ${activeTab === 'social' ? 'Social Media' : 'Web Development'} ${tier.name} plan.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-3 px-6 rounded-xl font-bold transition-all duration-300 text-center block ${
                    tier.highlight
                      ? "bg-accent text-background hover:brightness-90 shadow-lg shadow-accent/25"
                      : "bg-transparent border border-gray-700 text-white hover:border-gray-500 hover:bg-gray-800"
                  }`}
                >
                  {tier.buttonText}
                </a>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {activeTab === "web" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center"
          >
            <p className="text-gray-400 font-mono text-sm max-w-2xl mx-auto px-4 py-3 bg-surface/50 border border-border rounded-xl inline-block">
              <span className="text-accent font-bold">Note:</span> We specialize in <span className="text-gray-200">ReactJS</span> and <span className="text-gray-200">Next.js</span>, but we can easily accommodate any other tech stack or programming language upon request!
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
