"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Upload, FileJson, ArrowRight, ShieldCheck, Database, Zap, Loader2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export default function ConnectView() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [accordionOpen, setAccordionOpen] = useState(false);

  // Required fields for a valid Firebase Service Account JSON.
  const REQUIRED_FIELDS = ["type", "project_id", "private_key", "client_email"];

  const validateServiceAccount = (json: Record<string, unknown>): string | null => {
    if (json.type !== "service_account") {
      return 'Invalid file type. Expected \'type\': \'service_account\'.';
    }
    for (const field of REQUIRED_FIELDS) {
      if (!json[field]) {
        return `Missing required field: '${field}'. Is this a Service Account JSON?`;
      }
    }
    return null;
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setError(null);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    setValidationError(null);
    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;
    if (droppedFile.type !== "application/json" && !droppedFile.name.endsWith(".json")) {
      setValidationError("Please drop a valid .json file.");
      return;
    }
    // Read and validate immediately on drop so feedback is instant.
    droppedFile.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        const err = validateServiceAccount(parsed);
        if (err) { setValidationError(err); return; }
        setFile(droppedFile);
      } catch {
        setValidationError("Could not parse JSON. Please check the file is valid.");
      }
    });
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setError(null);
    setValidationError(null);
    if (!selectedFile) return;
    selectedFile.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        const err = validateServiceAccount(parsed);
        if (err) { setValidationError(err); return; }
        setFile(selectedFile);
      } catch {
        setValidationError("Could not parse JSON. Please check the file is valid.");
      }
    });
  };

  const handleConnect = async () => {
    if (!file) return;
    setIsConnecting(true);
    setError(null);

    try {
      const text = await file.text();
      const serviceAccount = JSON.parse(text);

      const res = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceAccount }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to parse or connect. Check your JSON.");
      setIsConnecting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 30,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring" as const, stiffness: 400, damping: 30 }
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 md:p-24 overflow-hidden">
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-4xl space-y-12 text-center"
      >
        {/* Hero Section */}
        <section className="space-y-4">
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-2">
            <Zap size={14} />
            <span>Introducing Phase 1</span>
          </motion.div>
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight">
            Data management, <br />
            <span className="text-zinc-400">reimagined for humans.</span>
          </motion.h1>
          <motion.p variants={itemVariants} className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Connect your Firestore project using a Service Account JSON to unlock a lightning-fast, spreadsheet-like interface.
          </motion.p>
        </section>

        {/* Dropzone Section */}
        <motion.div variants={itemVariants} className="relative group flex flex-col items-center space-y-8">
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={cn(
              "relative z-10 w-full max-w-2xl mx-auto rounded-3xl p-12 transition-all duration-500",
              "border-2 border-dashed glass flex flex-col items-center justify-center space-y-6",
              isDragging ? "border-accent bg-accent/5 scale-[1.02]" : "border-border-subtle",
              file ? "border-emerald-500/50 bg-emerald-500/[0.02]" : ""
            )}
          >
            <input 
              type="file" 
              accept=".json" 
              onChange={handleFileSelect}
              className="absolute inset-0 opacity-0 cursor-pointer" 
            />
            
            <div className={cn(
              "w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500",
              file ? "bg-emerald-500 text-white" : "bg-zinc-100 text-zinc-400 group-hover:scale-110 group-hover:bg-zinc-200"
            )}>
              {file ? <ShieldCheck size={40} /> : <FileJson size={40} />}
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold">
                {file ? file.name : "Drop your Service Account JSON"}
              </h3>
              <p className="text-zinc-400 font-medium">
                {file ? "Ready to initialize connection" : "or click here to browse files"}
              </p>
            </div>

            {/* Inline validation feedback */}
            {validationError && (
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-left max-w-sm">
                <span className="text-amber-500 text-lg leading-none mt-0.5">⚠</span>
                <p className="text-amber-700 text-[13px] font-medium leading-snug">{validationError}</p>
              </div>
            )}
          </div>

          <AnimatePresence>
            {file && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={handleConnect}
                disabled={isConnecting || !!validationError}
                className="relative z-20 flex items-center space-x-2 px-12 py-4 bg-foreground text-background rounded-full font-semibold hover:opacity-90 shadow-xl transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>Connect Project</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 font-semibold"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Background Decorative Blur */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-accent/5 blur-[120px] rounded-full -z-10 opacity-50" />
        </motion.div>

        {/* Features Minimalist */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          {[
            { icon: <Database size={20} />, title: "Full Visibility", desc: "View all collections and subcollections instantly." },
            { icon: <ShieldCheck size={20} />, title: "Zero Rules", desc: "Access the database bypassing security rules safely." },
            { icon: <Zap size={20} />, title: "Bulk Edit", desc: "Modify hundreds of documents in a single click." }
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center space-y-3">
              <div className="w-10 h-10 rounded-full border border-border-subtle flex items-center justify-center text-zinc-400">
                {f.icon}
              </div>
              <h4 className="font-semibold">{f.title}</h4>
              <p className="text-sm text-zinc-400 font-medium leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Onboarding accordion */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        style={{ width: "100%", maxWidth: 480, marginTop: 8 }}
      >
        <button
          onClick={() => setAccordionOpen((v) => !v)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 18px",
            borderRadius: 14,
            border: "1px solid var(--border)",
            background: "var(--surface-secondary)",
            color: "var(--text-secondary)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <span>❓ How do I get a Service Account JSON?</span>
          <motion.span
            animate={{ rotate: accordionOpen ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            style={{ display: "flex" }}
          >
            <ChevronDown size={15} />
          </motion.span>
        </button>

        <AnimatePresence>
          {accordionOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              style={{ overflow: "hidden" }}
            >
              <div
                style={{
                  marginTop: 8,
                  padding: "18px 20px",
                  borderRadius: 14,
                  border: "1px solid var(--border-subtle-solid)",
                  background: "var(--surface-tertiary)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {[
                  { n: 1, text: "Open the Firebase Console and select your project." },
                  { n: 2, text: "Go to Project Settings (gear icon) → Service accounts tab." },
                  { n: 3, text: 'Click "Generate new private key" → Confirm in the dialog.' },
                  { n: 4, text: "A .json file downloads automatically — drop it in the box above." },
                ].map(({ n, text }) => (
                  <div key={n} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span
                      style={{
                        flexShrink: 0,
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        backgroundColor: "var(--accent)",
                        color: "#fff",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginTop: 1,
                        opacity: 0.8,
                      }}
                    >
                      {n}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--text-primary)", opacity: 0.7, lineHeight: 1.6 }}>
                      {text}
                    </span>
                  </div>
                ))}
                <a
                  href="https://console.firebase.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    marginTop: 4,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--accent)",
                    textDecoration: "none",
                  }}
                >
                  Open Firebase Console →
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>


      {/* Footer minimal */}
      <motion.footer 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 1 }}
        className="fixed bottom-8 text-zinc-300 text-xs font-medium tracking-widest uppercase"
      >
        Built for productivity • Next.js + Firebase
      </motion.footer>
    </main>
  );
}
