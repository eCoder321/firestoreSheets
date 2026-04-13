"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { Upload, FileJson, ArrowRight, ShieldCheck, Database, Zap, Loader2, ChevronDown, Globe } from "lucide-react";
import { cn } from "@/lib/cn";

export default function ConnectView() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  // Tab states
  const [activeTab, setActiveTab] = useState<"oauth" | "json">("oauth");

  // JSON Flow specific
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [accordionOpen, setAccordionOpen] = useState(false);

  // OAuth Flow specific
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // General state
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Once authenticated via Google, fetch projects
  useEffect(() => {
    if (status === "authenticated" && session) {
      setActiveTab("oauth");
      fetchProjects();
    }
  }, [status, session]);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    setError(null);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setProjects(data.projects || []);
      if (data.projects?.length === 1) {
        setSelectedProjectId(data.projects[0].projectId);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch your Firebase projects.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleOAuthConnect = async () => {
    if (!selectedProjectId || !session || !(session as any).accessToken) return;
    setIsConnecting(true);
    setError(null);

    try {
      const res = await fetch("/api/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oauthToken: (session as any).accessToken,
          projectId: selectedProjectId,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to securely connect to project.");
      setIsConnecting(false);
    }
  };

  const REQUIRED_FIELDS = ["type", "project_id", "private_key", "client_email"];

  const validateServiceAccount = (json: Record<string, unknown>): string | null => {
    if (json.type !== "service_account") return "Invalid file type. Expected 'type': 'service_account'.";
    for (const field of REQUIRED_FIELDS) {
      if (!json[field]) return `Missing required field: '${field}'. Is this a Service Account JSON?`;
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
    droppedFile.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        const err = validateServiceAccount(parsed);
        if (err) { setValidationError(err); return; }
        setFile(droppedFile);
      } catch {
        setValidationError("Could not parse JSON.");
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
        setValidationError("Could not parse JSON.");
      }
    });
  };

  const handleJSONConnect = async () => {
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
      setError(err.message || "Failed to parse or connect.");
      setIsConnecting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 30, staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 400, damping: 30 } }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 md:p-24 overflow-hidden">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-4xl space-y-10 text-center">
        
        {/* Hero Section */}
        <section className="space-y-4">
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-2">
            <Zap size={14} />
            <span>Introducing Phase 5</span>
          </motion.div>
          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight">
            Data management, <br />
            <span className="text-zinc-400">reimagined for humans.</span>
          </motion.h1>
          <motion.p variants={itemVariants} className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Connect to your Firebase project instantly via Google OAuth, or drop your Service Account JSON.
          </motion.p>
        </section>

        {/* Tab Navigator */}
        <motion.div variants={itemVariants} className="flex items-center justify-center space-x-4">
          <button 
            onClick={() => setActiveTab("oauth")}
            className={cn("px-6 py-2 rounded-full font-semibold transition-all", activeTab === "oauth" ? "bg-accent text-white shadow-md shadow-accent/20" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200")}
          >
            Google OAuth
          </button>
          <button 
            onClick={() => setActiveTab("json")}
            className={cn("px-6 py-2 rounded-full font-semibold transition-all", activeTab === "json" ? "bg-accent text-white shadow-md shadow-accent/20" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200")}
          >
            Service JSON
          </button>
        </motion.div>

        {/* Connection Interfaces */}
        <motion.div variants={itemVariants} className="relative group flex flex-col items-center space-y-8 min-h-[300px]">
          
          <AnimatePresence mode="wait">
            {activeTab === "oauth" ? (
              <motion.div key="oauth" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="w-full max-w-xl mx-auto space-y-6 flex flex-col items-center">
                {status === "loading" ? (
                  <Loader2 className="animate-spin text-accent" size={32} />
                ) : status === "authenticated" ? (
                  <div className="w-full bg-white border border-border-subtle rounded-3xl p-8 shadow-sm flex flex-col items-center space-y-6">
                    <div className="flex flex-col items-center space-y-2">
                       <img src={session.user?.image || ""} className="w-16 h-16 rounded-full border-2 border-accent p-1" />
                       <h3 className="text-lg font-bold">Welcome, {session.user?.name}</h3>
                       <button onClick={() => signOut()} className="text-sm font-semibold text-zinc-400 hover:text-red-500 transition-colors">Sign out & Use different account</button>
                    </div>

                    <div className="w-full text-left space-y-2">
                      <label className="text-sm font-bold text-zinc-700">Select Firebase Project</label>
                      {loadingProjects ? (
                        <div className="flex items-center gap-2 text-zinc-500 text-sm py-3 px-4 border border-border-subtle rounded-xl bg-zinc-50"><Loader2 className="animate-spin" size={16}/> Fetching your projects...</div>
                      ) : (
                        <select 
                          value={selectedProjectId || ""} 
                          onChange={(e) => setSelectedProjectId(e.target.value)}
                          className="w-full py-3 px-4 bg-zinc-50 border border-border-subtle rounded-xl text-zinc-800 font-semibold focus:outline-none focus:ring-2 focus:ring-accent/50 appearance-none"
                        >
                          <option value="" disabled>-- Select a Project --</option>
                          {projects.map(p => <option key={p.projectId} value={p.projectId}>{p.displayName} ({p.projectId})</option>)}
                        </select>
                      )}
                    </div>

                    <button
                      onClick={handleOAuthConnect}
                      disabled={!selectedProjectId || isConnecting}
                      className="w-full flex items-center justify-center space-x-2 px-12 py-4 bg-foreground text-background rounded-xl font-bold hover:opacity-90 shadow-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isConnecting ? <><Loader2 className="animate-spin" size={18} /><span>Connecting...</span></> : <><span>Connect Project</span><ArrowRight size={18} /></>}
                    </button>
                    {error && <p className="text-red-500 font-semibold text-sm">{error}</p>}
                  </div>
                ) : (
                  <div className="w-full bg-white border border-border-subtle rounded-3xl p-12 shadow-sm flex flex-col items-center space-y-6">
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-500"><Globe size={40} /></div>
                    <div className="space-y-2 text-center">
                      <h3 className="text-xl font-bold">Secure Access</h3>
                      <p className="text-zinc-500 max-w-sm mx-auto font-medium">Log in with your Google account to automatically discover and connect to your Firebase projects.</p>
                    </div>
                    <button onClick={() => signIn("google")} className="flex items-center justify-center space-x-3 px-8 py-4 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98]">
                      <span>Sign in with Google</span>
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div key="json" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="w-full flex flex-col items-center">
                <div 
                  onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
                  className={cn("relative z-10 w-full max-w-2xl mx-auto rounded-3xl p-12 transition-all duration-500 border-2 border-dashed glass flex flex-col items-center justify-center space-y-6", isDragging ? "border-accent bg-accent/5 scale-[1.02]" : "border-border-subtle", file ? "border-emerald-500/50 bg-emerald-500/[0.02]" : "")}
                >
                  <input type="file" accept=".json" onChange={handleFileSelect} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500", file ? "bg-emerald-500 text-white" : "bg-zinc-100 text-zinc-400 group-hover:scale-110 group-hover:bg-zinc-200")}>
                    {file ? <ShieldCheck size={40} /> : <FileJson size={40} />}
                  </div>
                  <div className="space-y-2 text-center">
                    <h3 className="text-xl font-semibold">{file ? file.name : "Drop your Service Account JSON"}</h3>
                    <p className="text-zinc-400 font-medium">{file ? "Ready to initialize connection" : "or click here to browse files"}</p>
                  </div>
                  {validationError && (
                    <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-left max-w-sm"><span className="text-amber-500 text-lg leading-none mt-0.5">⚠</span><p className="text-amber-700 text-[13px] font-medium leading-snug">{validationError}</p></div>
                  )}
                </div>

                <AnimatePresence>
                  {file && (
                    <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} onClick={handleJSONConnect} disabled={isConnecting || !!validationError} className="mt-8 relative z-20 flex items-center space-x-2 px-12 py-4 bg-foreground text-background rounded-full font-semibold hover:opacity-90 shadow-xl transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed">
                      {isConnecting ? <><Loader2 className="animate-spin" size={18} /><span>Connecting...</span></> : <><span>Connect Project</span><ArrowRight size={18} /></>}
                    </motion.button>
                  )}
                  {error && <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 font-semibold mt-4">{error}</motion.p>}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Features Minimalist */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 opacity-70">
          {[
            { icon: <Database size={20} />, title: "Full Visibility", desc: "View all collections and subcollections instantly." },
            { icon: <ShieldCheck size={20} />, title: "Zero Rules", desc: "Access the database bypassing security rules safely." },
            { icon: <Zap size={20} />, title: "Bulk Edit", desc: "Modify hundreds of documents in a single click." }
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center space-y-3">
              <div className="w-10 h-10 rounded-full border border-border-subtle flex items-center justify-center text-zinc-400">{f.icon}</div>
              <div className="space-y-1"><h4 className="font-semibold text-foreground text-sm">{f.title}</h4><p className="text-zinc-400 text-[13px] max-w-[200px] leading-relaxed">{f.desc}</p></div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </main>
  );
}
