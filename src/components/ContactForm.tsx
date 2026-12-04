"use client";

import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { Send, Mail, User, MessageSquare, CheckCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import emailjs from "@emailjs/browser";

// ---------------------------------------------------------------------------
// EmailJS configuration
// Sign up at https://www.emailjs.com/ (free tier: 200 emails/month)
// 1. Create a service (Gmail) → copy the Service ID
// 2. Create an email template with variables: {{from_name}}, {{from_email}}, {{message}}
//    Set "To Email" field to oshanjayasri@gmail.com in the template settings
// 3. Copy your Public Key from Account → API Keys
// Then replace the three constants below:
// ---------------------------------------------------------------------------
const EMAILJS_SERVICE_ID  = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID  || "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "YOUR_TEMPLATE_ID";
const EMAILJS_PUBLIC_KEY  = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY  || "YOUR_PUBLIC_KEY";

type FormData = {
  name: string;
  email: string;
  message: string;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>();
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const onSubmit = async (data: FormData) => {
    setSubmitState("submitting");
    setErrorMsg("");

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name:  data.name,
          from_email: data.email,
          message:    data.message,
          to_email:   "oshanjayasri@gmail.com",
          reply_to:   data.email,
        },
        EMAILJS_PUBLIC_KEY
      );

      setSubmitState("success");
      reset();
      setTimeout(() => setSubmitState("idle"), 5000);
    } catch (err) {
      console.error("EmailJS error:", err);
      setErrorMsg("Failed to send message. Please try again or email me directly at oshanjayasri@gmail.com");
      setSubmitState("error");
      setTimeout(() => setSubmitState("idle"), 6000);
    }
  };

  return (
    <section id="contact" className="py-24 px-6 relative">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            <span className="text-accent">/</span> Let's Connect
          </h2>
          <p className="text-gray-400 font-mono max-w-2xl mx-auto">
            Ready to collaborate on your next project or discuss cybersecurity? Drop me a message.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-surface/50 border border-border p-8 md:p-12 rounded-2xl relative overflow-hidden"
        >
          {/* Subtle gradient background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

          {/* Success Banner */}
          {submitState === "success" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex items-center gap-3 px-5 py-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 font-mono text-sm"
            >
              <CheckCircle size={18} className="shrink-0" />
              Message sent! I'll get back to you soon.
            </motion.div>
          )}

          {/* Error Banner */}
          {submitState === "error" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex items-start gap-3 px-5 py-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-sm"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-mono text-gray-400 flex items-center gap-2">
                  <User size={14} /> Name
                </label>
                <input
                  id="name"
                  {...register("name", { required: "Name is required" })}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-accent transition-colors duration-300"
                  placeholder="John Doe"
                  disabled={submitState === "submitting"}
                />
                {errors.name && <p className="text-red-500 text-xs font-mono mt-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-mono text-gray-400 flex items-center gap-2">
                  <Mail size={14} /> Email
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-accent transition-colors duration-300"
                  placeholder="john@example.com"
                  disabled={submitState === "submitting"}
                />
                {errors.email && <p className="text-red-500 text-xs font-mono mt-1">{errors.email.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-mono text-gray-400 flex items-center gap-2">
                <MessageSquare size={14} /> Message
              </label>
              <textarea
                id="message"
                {...register("message", { required: "Message is required", minLength: { value: 10, message: "Message is too short" } })}
                rows={5}
                className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:border-accent transition-colors duration-300 resize-none"
                placeholder="How can I help you?"
                disabled={submitState === "submitting"}
              />
              {errors.message && <p className="text-red-500 text-xs font-mono mt-1">{errors.message.message}</p>}
            </div>

            <button
              id="contact-submit-btn"
              type="submit"
              disabled={submitState === "submitting" || submitState === "success"}
              className="w-full md:w-auto px-8 py-4 bg-foreground text-background font-bold rounded-lg hover:bg-accent hover:text-background transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitState === "submitting" ? (
                <>
                  <span className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  Sending…
                </>
              ) : submitState === "success" ? (
                <>
                  <CheckCircle size={18} /> Sent!
                </>
              ) : (
                <>Send Message <Send size={18} /></>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
