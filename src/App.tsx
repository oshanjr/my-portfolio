import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Music } from "./pages/Music";
import { Admin } from "./pages/Admin";
import { Blog } from "./pages/Blog";
import { BlogPost } from "./pages/BlogPost";
import { Achievements } from "./pages/Achievements";
import { Projects } from "./pages/Projects";
import { ProjectSingle } from "./pages/ProjectSingle";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen selection:bg-accent selection:text-background relative flex flex-col">
        {/* Noise Overlay */}
        <div className="noise-bg" />
        
        <Navbar />
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectSingle />} />
            <Route path="/music" element={<Music />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/achievements" element={<Achievements />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}


