import { Post } from "./types";

const POSTS_KEY = "mural_vagas_posts";
const AUTH_KEY = "mural_vagas_auth";

// Simple admin credentials (frontend-only demo)
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin";

export function getPosts(): Post[] {
  const data = localStorage.getItem(POSTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function savePosts(posts: Post[]) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

export function addPost(post: Omit<Post, "id" | "createdAt" | "archived">): Post {
  const posts = getPosts();
  const newPost: Post = {
    ...post,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    archived: false,
  };
  posts.unshift(newPost);
  savePosts(posts);
  return newPost;
}

export function archivePost(id: string) {
  const posts = getPosts();
  const idx = posts.findIndex((p) => p.id === id);
  if (idx !== -1) {
    posts[idx].archived = true;
    savePosts(posts);
  }
}

export function updatePost(id: string, data: Partial<Omit<Post, "id" | "createdAt">>) {
  const posts = getPosts();
  const idx = posts.findIndex((p) => p.id === id);
  if (idx !== -1) {
    posts[idx] = { ...posts[idx], ...data };
    savePosts(posts);
  }
}

export function deletePost(id: string) {
  const posts = getPosts().filter((p) => p.id !== id);
  savePosts(posts);
}

export function login(username: string, password: string): boolean {
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    localStorage.setItem(AUTH_KEY, "true");
    return true;
  }
  return false;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
}

export function isAuthenticated(): boolean {
  return localStorage.getItem(AUTH_KEY) === "true";
}
