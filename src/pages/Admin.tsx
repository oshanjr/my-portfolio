import { useEffect, useState } from "react";
import { signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";
import { collection, onSnapshot, doc, deleteDoc, setDoc, addDoc, query, orderBy } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../lib/firebase";
import { seedDatabase } from "../lib/seed";
import { LogOut, Plus, Trash2, Edit2, Database, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type TabType = "projects" | "releases" | "blogs";

export function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("projects");
  
  const [projects, setProjects] = useState<any[]>([]);
  const [releases, setReleases] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [isPreview, setIsPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const uploadToImgBB = async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('https://api.imgbb.com/1/upload?key=bc553417a066d0fd3fa662fca347cefd', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (data.success) {
      return data.data.url;
    }
    throw new Error("Upload failed");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    try {
      const file = e.target.files[0];
      const url = await uploadToImgBB(file);
      setFormData({ ...formData, [field]: url });
    } catch (error) {
      console.error("Image upload error", error);
      alert("Failed to upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleScreenshotsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    try {
      const files = Array.from(e.target.files);
      const urls = await Promise.all(files.map(file => uploadToImgBB(file)));
      const existing = formData.screenshots || [];
      setFormData({ ...formData, screenshots: [...existing, ...urls] });
    } catch (error) {
      console.error("Screenshots upload error", error);
      alert("Failed to upload screenshots.");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        if (currentUser.email === "oshanjayasri@gmail.com") {
          setIsAdmin(true);
          setLoginError("");
        } else {
          setIsAdmin(false);
          setLoginError("Unauthorized: Only oshanjayasri@gmail.com can access the admin panel.");
          signOut(auth);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !isAdmin) return;

    const unsubProjects = onSnapshot(
      query(collection(db, "projects"), orderBy("order")),
      (snapshot) => setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))),
      (error) => handleFirestoreError(error, OperationType.GET, "projects")
    );

    const unsubReleases = onSnapshot(
      query(collection(db, "releases"), orderBy("order")),
      (snapshot) => setReleases(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))),
      (error) => handleFirestoreError(error, OperationType.GET, "releases")
    );

    const unsubBlogs = onSnapshot(
      query(collection(db, "blogs"), orderBy("date", "desc")),
      (snapshot) => setBlogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))),
      (error) => handleFirestoreError(error, OperationType.GET, "blogs")
    );

    return () => {
      unsubProjects();
      unsubReleases();
      unsubBlogs();
    };
  }, [user, isAdmin]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleDelete = async (collectionName: string, id: string) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await deleteDoc(doc(db, collectionName, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
      }
    }
  };

  const handleSeed = async () => {
    if (window.confirm("Seed Database only adds default sample items when a collection is empty. Continue?")) {
      await seedDatabase();
    }
  };

  const openModal = () => {
    setFormData({});
    setSaveError("");
    setIsPreview(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({});
    setSaveError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    setIsSaving(true);
    try {
      let dataToSave = { ...formData };
      
      // Data type conversions
      if (activeTab === "projects") {
        dataToSave.order = Number(dataToSave.order || 0);
        if (typeof dataToSave.tags === 'string') {
          dataToSave.tags = dataToSave.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
        } else if (!Array.isArray(dataToSave.tags)) {
          dataToSave.tags = [];
        }
        if (typeof dataToSave.imageUrl === 'string' && !dataToSave.imageUrl.trim()) {
          delete dataToSave.imageUrl;
        }
        if (typeof dataToSave.liveUrl === 'string') {
          const trimmedUrl = dataToSave.liveUrl.trim();
          if (trimmedUrl) {
            dataToSave.liveUrl = /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
          } else {
            delete dataToSave.liveUrl;
          }
        }
      } else if (activeTab === "releases") {
        dataToSave.order = Number(dataToSave.order || 0);
      } else if (activeTab === "blogs") {
        dataToSave.published = dataToSave.published === true || dataToSave.published === "true";
        if (!dataToSave.date) {
          dataToSave.date = new Date().toISOString();
        }
      }

      await addDoc(collection(db, activeTab), dataToSave);
      closeModal();
    } catch (error) {
      console.error("Error saving document:", error);
      const message = error instanceof Error ? error.message : String(error);
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="bg-surface border border-border p-8 rounded-2xl max-w-md w-full text-center">
          <h1 className="text-2xl font-bold mb-6">Admin Login</h1>
          {loginError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-mono">
              {loginError}
            </div>
          )}
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-foreground text-background rounded-lg font-medium hover:bg-accent transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const getActiveData = () => {
    if (activeTab === "projects") return projects;
    if (activeTab === "releases") return releases;
    return blogs;
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">{user.email}</span>
            <button onClick={handleSeed} className="p-2 bg-surface border border-border rounded-lg hover:text-accent" title="Seed Database">
              <Database size={18} />
            </button>
            <button onClick={handleLogout} className="p-2 bg-surface border border-border rounded-lg hover:text-red-500">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-8 border-b border-border pb-4 overflow-x-auto">
          {["projects", "releases", "blogs"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as TabType)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize whitespace-nowrap ${activeTab === tab ? "bg-accent text-background" : "bg-surface text-gray-400 hover:text-foreground"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-surface/50 border border-border rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold capitalize">{activeTab}</h2>
            <button onClick={openModal} className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-accent transition-colors">
              <Plus size={16} /> Add New
            </button>
          </div>

          <div className="space-y-4">
            {getActiveData().map((item) => (
              <div key={item.id} className="flex justify-between items-center p-4 bg-background border border-border rounded-xl">
                <div>
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-sm text-gray-500 font-mono">
                    {activeTab === "projects" && item.description.substring(0, 50) + "..."}
                    {activeTab === "releases" && `${item.type} • ${item.genre}`}
                    {activeTab === "blogs" && `${new Date(item.date).toLocaleDateString()} • ${item.published ? 'Published' : 'Draft'}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDelete(activeTab, item.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
            {getActiveData().length === 0 && (
              <div className="text-center py-12 text-gray-500 font-mono">
                No {activeTab} found. Click "Add New" to create one.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add New Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-border sticky top-0 bg-surface z-10">
              <h2 className="text-xl font-bold capitalize">Add New {activeTab.slice(0, -1)}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-foreground">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6">
              {saveError && (
                <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm font-mono break-words">
                  Failed to save: {saveError}
                </div>
              )}
              {/* Project Fields */}
              {activeTab === "projects" && (
                <>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Title</label>
                    <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.title || ""} onChange={e => setFormData({...formData, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Description</label>
                    <textarea required className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent h-24" value={formData.description || ""} onChange={e => setFormData({...formData, description: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Live Project URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://my-web-project.vercel.app"
                      className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent"
                      value={formData.liveUrl || ""}
                      onChange={e => setFormData({...formData, liveUrl: e.target.value})}
                    />
                    <p className="text-xs text-gray-500 font-mono mt-1">
                      If provided, visitors can interact with a live preview inside the project page.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Icon (Lucide Name)</label>
                      <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.icon || ""} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Order</label>
                      <input required type="number" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.order || ""} onChange={e => setFormData({...formData, order: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Tags (comma separated)</label>
                    <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.tags || ""} onChange={e => setFormData({...formData, tags: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Tailwind ClassName (for grid sizing)</label>
                    <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.className || ""} onChange={e => setFormData({...formData, className: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Cover Art / Image URL (Optional)</label>
                    <div className="flex gap-2 items-center">
                      <input type="text" placeholder="https://..." className="flex-1 bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.imageUrl || ""} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                      <label className="cursor-pointer bg-surface border border-border px-4 py-2 rounded-lg hover:text-accent transition-colors">
                        {isUploading ? "Uploading..." : "Upload"}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'imageUrl')} disabled={isUploading} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Screenshots (Optional)</label>
                    <div className="flex flex-col gap-2">
                      <label className="cursor-pointer bg-surface border border-border px-4 py-2 rounded-lg hover:text-accent transition-colors text-center">
                        {isUploading ? "Uploading..." : "Upload Screenshots"}
                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleScreenshotsUpload} disabled={isUploading} />
                      </label>
                      {formData.screenshots && formData.screenshots.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 mt-2">
                          {formData.screenshots.map((url: string, idx: number) => (
                            <div key={idx} className="relative group">
                              <img src={url} alt={`Screenshot ${idx}`} className="w-full h-20 object-cover rounded-lg border border-border" />
                              <button type="button" onClick={() => setFormData({...formData, screenshots: formData.screenshots.filter((_: any, i: number) => i !== idx)})} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Release Fields */}
              {activeTab === "releases" && (
                <>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Title</label>
                    <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.title || ""} onChange={e => setFormData({...formData, title: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Type</label>
                      <input required type="text" placeholder="Single, EP, Album" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.type || ""} onChange={e => setFormData({...formData, type: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Genre</label>
                      <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.genre || ""} onChange={e => setFormData({...formData, genre: e.target.value})} />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Date</label>
                      <input required type="text" placeholder="2024" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.date || ""} onChange={e => setFormData({...formData, date: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Duration</label>
                      <input required type="text" placeholder="3:45" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.duration || ""} onChange={e => setFormData({...formData, duration: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-mono text-gray-400 mb-2">Order</label>
                      <input required type="number" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.order || ""} onChange={e => setFormData({...formData, order: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Cover (Tailwind classes or URL)</label>
                    <input required type="text" placeholder="bg-gradient-to-br from-blue-500 to-purple-600" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.cover || ""} onChange={e => setFormData({...formData, cover: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">SoundCloud URL (Optional)</label>
                    <input type="text" placeholder="https://soundcloud.com/..." className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.soundcloudUrl || ""} onChange={e => setFormData({...formData, soundcloudUrl: e.target.value})} />
                  </div>
                </>
              )}

              {/* Blog Fields */}
              {activeTab === "blogs" && (
                <>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Title</label>
                    <input required type="text" className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent" value={formData.title || ""} onChange={e => setFormData({...formData, title: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-mono text-gray-400 mb-2">Summary</label>
                    <textarea required className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:border-accent h-20" value={formData.summary || ""} onChange={e => setFormData({...formData, summary: e.target.value})} />
                  </div>
                  
                  <div className="border border-border rounded-lg overflow-hidden">
                    <div className="flex bg-background border-b border-border">
                      <button type="button" onClick={() => setIsPreview(false)} className={`px-4 py-2 text-sm font-mono ${!isPreview ? 'bg-surface text-accent' : 'text-gray-400 hover:text-foreground'}`}>Write (Markdown)</button>
                      <button type="button" onClick={() => setIsPreview(true)} className={`px-4 py-2 text-sm font-mono ${isPreview ? 'bg-surface text-accent' : 'text-gray-400 hover:text-foreground'}`}>Preview</button>
                    </div>
                    <div className="bg-background min-h-[300px] p-0">
                      {isPreview ? (
                        <div className="p-4 prose prose-invert prose-accent max-w-none min-h-[300px]">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {formData.content || "*No content yet...*"}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <textarea 
                          required 
                          placeholder="# Hello World\n\nWrite your markdown here..."
                          className="w-full h-full min-h-[300px] bg-transparent p-4 focus:outline-none font-mono text-sm resize-y" 
                          value={formData.content || ""} 
                          onChange={e => setFormData({...formData, content: e.target.value})} 
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-accent" checked={formData.published || false} onChange={e => setFormData({...formData, published: e.target.checked})} />
                      <span className="text-sm font-mono text-gray-400">Publish immediately</span>
                    </label>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-4 pt-4 border-t border-border">
                <button type="button" onClick={closeModal} className="px-6 py-2 rounded-lg font-medium hover:bg-surface transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isUploading || isSaving} className="px-6 py-2 bg-accent text-background rounded-lg font-medium hover:bg-[#b3e600] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {isUploading ? "Uploading..." : isSaving ? "Saving..." : `Save ${activeTab.slice(0, -1)}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
