import { useState, useCallback } from "react";
import { isAuthenticated, logout, getPosts, archivePost, deletePost } from "@/lib/store";
import { LayoutMode, Post } from "@/lib/types";
import LoginModal from "@/components/LoginModal";
import CreatePost from "@/components/CreatePost";
import PostHistory from "@/components/PostHistory";
import PostDisplay from "@/components/PostDisplay";
import heroBg from "@/assets/hero-bg.jpg";
import { Bell, LogOut, Plus, History, LayoutGrid, List, GalleryHorizontalEnd, GraduationCap } from "lucide-react";

type View = "mural" | "create" | "history";

const Index = ({ admin: isAdminRoute }: { admin?: boolean }) => {
  const [auth, setAuth] = useState(isAdminRoute ? isAuthenticated() : false);
  const [showLogin, setShowLogin] = useState(isAdminRoute && !isAuthenticated());
  const [view, setView] = useState<View>("mural");
  const [layout, setLayout] = useState<LayoutMode>("grid");
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [posts, setPosts] = useState<Post[]>(() => getPosts().filter((p) => !p.archived));
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const refreshPosts = useCallback(() => {
    setPosts(getPosts().filter((p) => !p.archived));
  }, []);

  const handleLogout = () => {
    logout();
    setAuth(false);
    setView("mural");
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta postagem?")) {
      deletePost(id);
      refreshPosts();
    }
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setView("create");
  };

  const layoutIcons: Record<LayoutMode, React.ReactNode> = {
    carousel: <GalleryHorizontalEnd size={16} />,
    grid: <LayoutGrid size={16} />,
    list: <List size={16} />,
  };

  const layoutLabels: Record<LayoutMode, string> = {
    carousel: "Carrossel",
    grid: "Grid",
    list: "Lista",
  };

  if (view === "create" && auth) {
    return (
      <CreatePost
        onBack={() => { setView("mural"); setEditingPost(null); refreshPosts(); }}
        onCreated={() => { setView("mural"); setEditingPost(null); refreshPosts(); }}
        editingPost={editingPost}
      />
    );
  }

  if (view === "history" && auth) {
    return <PostHistory onBack={() => { setView("mural"); refreshPosts(); }} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="toolbar">
        <div className="flex items-center gap-3">
          <GraduationCap className="text-primary-foreground" size={28} />
          <span className="text-primary-foreground font-bold text-lg tracking-tight" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            FATEC SJC
          </span>
        </div>

        <div className="flex items-center gap-2">
          {auth ? (
            <>
              <button
                onClick={() => setView("create")}
                className="btn-toolbar bg-primary text-primary-foreground flex items-center gap-2"
              >
                <Plus size={16} /> Nova Postagem
              </button>
              <button
                onClick={() => setView("history")}
                className="btn-toolbar bg-secondary text-secondary-foreground flex items-center gap-2"
              >
                <History size={16} /> Histórico
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowLayoutMenu(!showLayoutMenu)}
                  className="btn-toolbar bg-muted/20 text-primary-foreground flex items-center gap-2 border border-border/30"
                >
                  {layoutIcons[layout]} {layoutLabels[layout]}
                </button>
                {showLayoutMenu && (
                  <div className="absolute top-full mt-1 right-0 bg-card text-card-foreground rounded-xl shadow-xl overflow-hidden z-20 min-w-[140px] border border-border">
                    {(["carousel", "grid", "list"] as LayoutMode[]).map((l) => (
                      <button
                        key={l}
                        onClick={() => { setLayout(l); setShowLayoutMenu(false); }}
                        className={`flex items-center gap-2 w-full px-4 py-2.5 text-left text-sm hover:bg-muted transition-colors ${
                          layout === l ? "bg-muted font-semibold text-primary" : ""
                        }`}
                      >
                        {layoutIcons[l]} {layoutLabels[l]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="w-px h-6 bg-border/30 mx-1" />
              <Bell className="text-yellow-400" size={20} />
              <button onClick={handleLogout} className="btn-toolbar text-primary-foreground/80 hover:text-primary-foreground flex items-center gap-1">
                <LogOut size={16} /> Sair
              </button>
            </>
          ) : null}
        </div>
      </nav>

      {/* Teal accent bar */}
      <div className="bg-secondary h-1" />

      {/* Hero Section */}
      <div
        className="hero-section"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="hero-overlay" />
        <div className="relative z-10 text-center px-4 w-full max-w-6xl">
          <h1
            className="text-5xl font-extrabold text-white mb-2 drop-shadow-lg"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            Mural de Vagas
          </h1>
          <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
            Confira as oportunidades disponíveis para alunos e ex-alunos da Fatec
          </p>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-primary rounded-full" />
            <h2
              className="text-2xl font-bold text-foreground"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Vagas Recentes
            </h2>
          </div>
          <span className="text-sm text-muted-foreground">
            {posts.length} {posts.length === 1 ? "vaga disponível" : "vagas disponíveis"}
          </span>
        </div>

        <PostDisplay
          posts={posts}
          layout={layout}
          isAdmin={auth}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Footer */}
      <footer className="bg-[hsl(var(--toolbar-bg))] text-primary-foreground/60 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm">
            © {new Date().getFullYear()} Fatec São José dos Campos — Mural de Vagas
          </p>
        </div>
      </footer>

      {/* Login Modal */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLoginSuccess={() => {
            setShowLogin(false);
            setAuth(true);
            refreshPosts();
          }}
        />
      )}
    </div>
  );
};

export default Index;
