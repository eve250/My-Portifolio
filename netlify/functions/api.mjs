// Portfolio API — runs as a single Netlify Function at /api/*
// Content is stored in Netlify Blobs (no separate backend server needed).
//
// Endpoints mirror the old Django REST API so src/lib/api.js works unchanged:
//   GET  /content/                      public  full site payload
//   GET  /profile/                      public  profile
//   PATCH /profile/                     staff   JSON or multipart (avatar file)
//   GET  /projects/ services/ experience/ education/            public lists
//   POST /projects/ services/ experience/ education/            staff create
//   GET/PATCH/DELETE /projects/:id/ ...                         public read, staff write
//   GET  /me/                           staff   { id, username, is_staff }
//   POST /auth/token/                   public  { username, password } -> { access, refresh }
//   POST /auth/token/refresh/           public  { refresh } -> { access }
//   GET  /media/:key                    public  uploaded image bytes

import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";

const CONTENT_STORE = "portfolio-content";
const MEDIA_STORE = "portfolio-media";
const CONTENT_KEY = "content";

const RESOURCE_NAMES = ["projects", "services", "experience", "education"];

/* ─────────────────────────────── seed content ─────────────────────────────── */

const SEED_PROFILE = {
  name: "Zziwa Eve Kobusingye",
  initials: "ZE",
  roles: ["Full-Stack Developer", "JavaScript & Django"],
  avatar: "/avatar.jpg",
  available: true,
  age: 22,
  city: "Kampala",
  residence: "Uganda",
  languages: [
    { name: "Luganda", level: 100 },
    { name: "English", level: 100 },
  ],
  skills: [
    { name: "HTML", level: 95 },
    { name: "CSS & Tailwind", level: 92 },
    { name: "JavaScript", level: 88 },
    { name: "React", level: 86 },
    { name: "Django", level: 82 },
    { name: "Database Management", level: 78 },
  ],
  tools: ["Tailwind CSS", "Vite", "Git & GitHub", "Figma", "PostgreSQL", "Trello"],
  socials: [
    { name: "GitHub", icon: "github", url: "#" },
    { name: "LinkedIn", icon: "linkedin", url: "#" },
    { name: "Twitter", icon: "twitter", url: "#" },
    { name: "Email", icon: "mail", url: "mailto:evezziwa@gmail.com" },
    { name: "WhatsApp", icon: "whatsapp", url: "https://wa.me/256709600953" },
  ],
  cvUrl: "#",
  email: "evezziwa@gmail.com",
  phone: "+256 783 508 962",
  whatsapp: "0709600953",
  heroEyebrow: "Portfolio 2026",
  heroPhrases: ["web interfaces.", "full-stack apps.", "responsive designs.", "clean databases."],
  reviewUrl:
    "mailto:evezziwa@gmail.com?subject=Review%20for%20Zziwa%20Eve%20Kobusingye&body=Hi%20Eve%2C%20here%20is%20my%20review%3A%0A%0A",
  brands: ["React", "Django", "Tailwind", "JavaScript", "Python", "PostgreSQL"],
};

const SEED_SERVICES = [
  {
    title: "Full-Stack Development",
    icon: "layers",
    color: "#DE6449",
    text: "Complete web applications with React on the front end and Django on the back end.",
  },
  {
    title: "Front-end Development",
    icon: "code",
    color: "#7C3550",
    text: "Fast, responsive and accessible interfaces built with HTML, CSS and Tailwind CSS.",
  },
  {
    title: "Backend & APIs",
    icon: "server",
    color: "#EE9663",
    text: "REST APIs, authentication and business logic powered by Django and Python.",
  },
  {
    title: "Database Management",
    icon: "database",
    color: "#DE6449",
    text: "Relational data modelling, queries and clean data structures that scale.",
  },
  {
    title: "UI Implementation",
    icon: "palette",
    color: "#7C3550",
    text: "Turning designs into pixel-perfect layouts that work on every screen size.",
  },
  {
    title: "Deployment & Maintenance",
    icon: "globe",
    color: "#EE9663",
    text: "Launching, monitoring and keeping your web project fast and up to date.",
  },
];

const SEED_PROJECTS = [
  {
    title: "Executive Intelligence Dashboard",
    category: "Full-Stack Development",
    stack: "React.Django",
    icon: "code",
    from: "#DE6449",
    to: "#EE9663",
    description:
      "This is a system that integrates with other systems to provide aggregated data for the executives enabling them to make quick decisions and have access to information from different systems in one system",
    links: [{ label: "EID", url: "https://eid.greenhillacademy.ac.ug/" }],
  },
  {
    title: "Authentication System",
    category: "Backend",
    stack: "React.Django",
    icon: "code",
    from: "#DE6449",
    to: "#EE9663",
    description: "This is a system that enables users access different systems through one auth",
    links: [{ label: "Auth System", url: "https://auth.greenhillacademy.ac.ug" }],
  },
  {
    title: "Inventory System",
    category: "Full-Stack",
    stack: "python-Django",
    icon: "code",
    from: "#DE6449",
    to: "#EE9663",
    description: "A system that nyondo hardware can use to manage their stock",
    links: [{ label: "Nyondo Inventory System", url: "https://nyondo-system-4.onrender.com" }],
  },
];

const SEED_EXPERIENCE = [
  {
    when: "2026 — Present",
    title: "Freelance Full-Stack Developer",
    place: "Remote",
    text: "Designing and building web applications for clients with React, Django and Tailwind CSS.",
  },
  {
    when: "2026",
    title: "Freelance Full-Stack Developer",
    place: "GreenHill Academy, Uganda",
    text: "Built an Executive Intelligence Dashboard that intergrated with all systems in the academy.",
  },
  {
    when: "2026",
    title: "Freelance Full-Stack Developer",
    place: "School projects",
    text: "Built a Store Management system and a video hosting system.",
  },
];

const SEED_EDUCATION = [
  {
    when: "2026 — Present",
    title: "Apprenticeship",
    place: "Refactory Academy",
    text: "Studying software development, databases and computer science fundamentals.",
  },
  {
    when: "2026",
    title: "Certificate in Software Engineering",
    place: "Refactory Academy",
    text: "Full-stack web development with HTML, CSS, Django, Python.",
  },
  {
    when: "2026",
    title: "Certificate in Database Management",
    place: "NextSolutech Academy",
    text: "Database management with MySQL and PostgreSQL.",
  },
  {
    when: "2022-2023",
    title: "High School",
    place: "Mengo Senior School",
    text: "Completed secondary education.",
  },
];

function seedContent() {
  const withMeta = (items) => items.map((item, index) => ({ id: index + 1, ...item, order: index }));
  return {
    profile: { ...SEED_PROFILE },
    services: withMeta(SEED_SERVICES),
    projects: withMeta(SEED_PROJECTS),
    experience: withMeta(SEED_EXPERIENCE),
    education: withMeta(SEED_EDUCATION),
  };
}

/* ─────────────────────────────── storage ─────────────────────────────── */

function contentStore() {
  return getStore({ name: CONTENT_STORE, consistency: "strong" });
}

function mediaStore() {
  return getStore(MEDIA_STORE);
}

function sortItems(items) {
  return [...items].sort(
    (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || (Number(a.id) || 0) - (Number(b.id) || 0)
  );
}

const ITEM_DEFAULTS = {
  projects: {
    title: "",
    category: "Full-Stack",
    stack: "",
    icon: "code",
    from: "#DE6449",
    to: "#EE9663",
    description: "",
    links: [],
    image: null,
    order: 0,
  },
  services: { title: "", icon: "code", color: "#DE6449", text: "", order: 0 },
  experience: { when: "", title: "", place: "", text: "", order: 0 },
  education: { when: "", title: "", place: "", text: "", order: 0 },
};

function str(value, fallback = "") {
  if (typeof value === "string") return value;
  if (value === undefined || value === null) return fallback;
  return String(value);
}

function arr(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => (item === undefined || item === null ? "" : String(item)));
}

function clampLevel(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function levelList(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter((item) => item && typeof item === "object")
    .map((item) => ({ name: str(item.name), level: clampLevel(item.level) }));
}

function socialList(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      name: str(item.name),
      icon: str(item.icon) || "mail",
      url: str(item.url) || "#",
    }));
}

function normalizeProfile(p = {}) {
  const seed = SEED_PROFILE;
  return {
    name: str(p.name, seed.name),
    initials: str(p.initials, seed.initials),
    roles: arr(p.roles, seed.roles),
    avatar: p.avatar === undefined ? seed.avatar : p.avatar || null,
    available: p.available === undefined ? seed.available : Boolean(p.available),
    age: (() => {
      const n = Number(p.age);
      return Number.isFinite(n) ? Math.trunc(n) : seed.age;
    })(),
    city: str(p.city, seed.city),
    residence: str(p.residence, seed.residence),
    languages: levelList(p.languages, seed.languages),
    skills: levelList(p.skills, seed.skills),
    tools: arr(p.tools, seed.tools),
    socials: socialList(p.socials, seed.socials),
    cvUrl: str(p.cvUrl, seed.cvUrl),
    email: str(p.email, seed.email),
    phone: str(p.phone, seed.phone),
    whatsapp: str(p.whatsapp, seed.whatsapp),
    heroEyebrow: str(p.heroEyebrow, seed.heroEyebrow),
    heroPhrases: arr(p.heroPhrases, seed.heroPhrases),
    reviewUrl: str(p.reviewUrl, seed.reviewUrl),
    brands: arr(p.brands, seed.brands),
  };
}

function normalizeItem(resource, item = {}) {
  const defaults = ITEM_DEFAULTS[resource];
  const out = { id: Number(item.id) || 0 };
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = item[key];
    if (key === "order") {
      const n = Number(value);
      out.order = Number.isFinite(n) ? Math.trunc(n) : fallback;
    } else if (key === "links") {
      out.links = Array.isArray(value)
        ? value
            .filter((link) => link && typeof link === "object")
            .map((link) => ({ label: str(link.label), url: str(link.url) }))
        : fallback;
    } else if (key === "image") {
      out.image = value ? String(value) : null;
    } else {
      out[key] = value === undefined || value === null ? fallback : String(value);
    }
  }
  return out;
}

function normalizeContent(doc) {
  const seed = seedContent();
  const out = { profile: normalizeProfile(doc.profile || {}) };
  for (const resource of RESOURCE_NAMES) {
    const source = Array.isArray(doc[resource]) ? doc[resource] : seed[resource];
    out[resource] = sortItems(source.map((item) => normalizeItem(resource, item)));
  }
  return out;
}

async function readContent() {
  const store = contentStore();
  let doc = await store.get(CONTENT_KEY, { type: "json" });
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    doc = seedContent();
    await store.setJSON(CONTENT_KEY, doc);
  }
  const normalized = normalizeContent(doc);
  return normalized;
}

async function writeContent(doc) {
  await contentStore().setJSON(CONTENT_KEY, doc);
}

/* ─────────────────────────────── media ─────────────────────────────── */

function isBlobLike(value) {
  return Boolean(value && typeof value === "object" && typeof value.arrayBuffer === "function");
}

function guessContentType(filename = "") {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".jpeg") || lower.endsWith(".jpg")) return "image/jpeg";
  return "application/octet-stream";
}

async function saveMedia(file, folder) {
  const original = typeof file.name === "string" && file.name ? file.name : "upload";
  const safe = original.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80) || "upload";
  const key = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safe}`;
  const bytes = await file.arrayBuffer();
  const contentType =
    typeof file.type === "string" && file.type && file.type !== "application/octet-stream"
      ? file.type
      : guessContentType(safe);
  await mediaStore().set(key, bytes, { metadata: { contentType } });
  return `/api/media/${key}`;
}

async function serveMedia(key) {
  if (!key) return json({ detail: "Not found." }, 404);
  const entry = await mediaStore().getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry || entry.data === undefined || entry.data === null) {
    return json({ detail: "Not found." }, 404);
  }
  const contentType = (entry.metadata && entry.metadata.contentType) || "application/octet-stream";
  return new Response(entry.data, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

/* ─────────────────────────────── auth ─────────────────────────────── */

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a), "utf8");
  const right = Buffer.from(String(b), "utf8");
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function tokenSecret() {
  if (process.env.TOKEN_SECRET) return process.env.TOKEN_SECRET;
  const pw = process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD || "";
  return sha256(`portfolio-token:${pw}`);
}

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function signToken(payload) {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify(payload));
  const data = `${header}.${body}`;
  const signature = crypto.createHmac("sha256", tokenSecret()).update(data).digest("base64url");
  return `${data}.${signature}`;
}

function verifyToken(token, expectedType) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const expected = crypto.createHmac("sha256", tokenSecret()).update(`${header}.${body}`).digest("base64url");
  if (!safeEqual(signature, expected)) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  if (payload.type !== expectedType) return null;
  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= now) return null;
  return payload;
}

function makeTokens(username) {
  const now = Math.floor(Date.now() / 1000);
  const access = signToken({ type: "access", username, iat: now, exp: now + 2 * 60 * 60 });
  const refresh = signToken({ type: "refresh", username, iat: now, exp: now + 7 * 24 * 60 * 60 });
  return { access, refresh };
}

function authPayload(req) {
  const header = req.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) return null;
  return verifyToken(match[1], "access");
}

function requireStaff(req) {
  const payload = authPayload(req);
  if (!payload) {
    throw httpError(401, "Given token not valid for any token type", { code: "token_not_valid" });
  }
  return payload;
}

function checkCredentials(username, password) {
  const envUser = process.env.ADMIN_USERNAME;
  const envPassword = process.env.ADMIN_PASSWORD;
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (!envUser || (!envPassword && !envHash)) {
    throw httpError(
      500,
      "Admin login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in Netlify environment variables."
    );
  }
  const userOk = safeEqual(sha256(username), sha256(envUser));
  const expected = envHash ? String(envHash).trim().toLowerCase() : sha256(envPassword);
  const passOk = safeEqual(sha256(password), expected);
  return userOk && passOk;
}

/* ─────────────────────────────── HTTP helpers ─────────────────────────────── */

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function httpError(status, detail, extra = {}) {
  const error = new Error(detail);
  error.status = status;
  error.body = { detail, ...extra };
  return error;
}

function methodNotAllowed(method) {
  return json({ detail: `Method "${method}" not allowed.` }, 405);
}

function toBool(value) {
  if (value === true || value === 1) return true;
  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(value.trim().toLowerCase());
  }
  return false;
}

function toInt(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function parseArrayField(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return [];
    try {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function readBody(req) {
  const type = (req.headers.get("content-type") || "").toLowerCase();
  const fields = {};
  const files = {};
  if (type.includes("multipart/form-data")) {
    const form = await req.formData();
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") fields[key] = value;
      else files[key] = value;
    }
    return { fields, files };
  }
  const raw = await req.text();
  let data = {};
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      throw httpError(400, "Invalid JSON body.");
    }
  }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    for (const [key, value] of Object.entries(data)) fields[key] = value;
  }
  return { fields, files };
}

/* ─────────────────────────────── handlers ─────────────────────────────── */

const PROFILE_TEXT_FIELDS = [
  "name",
  "initials",
  "city",
  "residence",
  "cvUrl",
  "email",
  "whatsapp",
  "phone",
  "heroEyebrow",
  "reviewUrl",
];
const PROFILE_LIST_FIELDS = ["roles", "languages", "skills", "tools", "socials", "heroPhrases", "brands"];

function applyProfileUpdates(current, fields) {
  const next = { ...current };
  for (const key of PROFILE_TEXT_FIELDS) {
    if (key in fields) next[key] = str(fields[key]);
  }
  if ("available" in fields) next.available = toBool(fields.available);
  if ("age" in fields) next.age = toInt(fields.age);
  for (const key of PROFILE_LIST_FIELDS) {
    if (key in fields) next[key] = parseArrayField(fields[key]);
  }
  next.roles = arr(next.roles);
  next.tools = arr(next.tools);
  next.heroPhrases = arr(next.heroPhrases);
  next.brands = arr(next.brands);
  next.languages = levelList(next.languages);
  next.skills = levelList(next.skills);
  next.socials = socialList(next.socials);
  return next;
}

async function handleProfile(req, method) {
  if (method === "GET") {
    const doc = await readContent();
    return json(doc.profile);
  }
  if (method === "PATCH" || method === "PUT") {
    requireStaff(req);
    const { fields, files } = await readBody(req);
    const doc = await readContent();
    let profile = applyProfileUpdates(doc.profile, fields);
    if (isBlobLike(files.avatar)) {
      profile.avatar = await saveMedia(files.avatar, "avatar");
    }
    profile = normalizeProfile(profile);
    doc.profile = profile;
    await writeContent(doc);
    return json(profile);
  }
  return methodNotAllowed(method);
}

async function readItemInput(req, resource) {
  const { fields, files } = await readBody(req);
  const defaults = ITEM_DEFAULTS[resource];
  const updates = {};
  for (const key of Object.keys(defaults)) {
    if (key === "order" || key === "image" || key === "links") continue;
    if (key in fields) updates[key] = str(fields[key]);
  }
  if ("order" in fields) updates.order = toInt(fields.order);
  if ("links" in fields) updates.links = parseArrayField(fields.links);
  if ("image" in fields && (fields.image === null || fields.image === "")) updates.image = null;
  if (resource === "projects" && isBlobLike(files.image)) {
    updates.image = await saveMedia(files.image, "projects");
  }
  return updates;
}

async function handleResource(req, method, resource, idPart) {
  // Collection endpoint: /projects/ ...
  if (idPart === undefined) {
    if (method !== "GET" && method !== "POST") return methodNotAllowed(method);
    const doc = await readContent();
    const items = doc[resource];
    if (method === "GET") return json(items);
    if (method === "POST") {
      requireStaff(req);
      const updates = await readItemInput(req, resource);
      const nextId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
      const created = normalizeItem(resource, { id: nextId, order: items.length, ...updates });
      doc[resource] = sortItems([...items, created]);
      await writeContent(doc);
      return json(created, 201);
    }
    return methodNotAllowed(method);
  }

  // Detail endpoint: /projects/:id/
  if (!["GET", "PATCH", "PUT", "DELETE"].includes(method)) return methodNotAllowed(method);
  const id = Number(idPart);
  if (!Number.isInteger(id) || id <= 0) return json({ detail: "Not found." }, 404);
  const doc = await readContent();
  const items = doc[resource];
  const index = items.findIndex((item) => Number(item.id) === id);
  if (index === -1) return json({ detail: "Not found." }, 404);

  if (method === "GET") return json(items[index]);

  if (method === "PATCH" || method === "PUT") {
    requireStaff(req);
    const updates = await readItemInput(req, resource);
    const merged = normalizeItem(resource, { ...items[index], ...updates });
    doc[resource] = sortItems(items.map((item, i) => (i === index ? merged : item)));
    await writeContent(doc);
    return json(merged);
  }

  if (method === "DELETE") {
    requireStaff(req);
    doc[resource] = items.filter((_, i) => i !== index);
    await writeContent(doc);
    return new Response(null, { status: 204 });
  }

  return methodNotAllowed(method);
}

async function handleLogin(req) {
  const { fields } = await readBody(req);
  const username = typeof fields.username === "string" ? fields.username : "";
  const password = typeof fields.password === "string" ? fields.password : "";
  if (!checkCredentials(username, password)) {
    return json({ detail: "No active account found with the given credentials" }, 401);
  }
  return json(makeTokens(username));
}

async function handleRefresh(req) {
  const { fields } = await readBody(req);
  const refresh = typeof fields.refresh === "string" ? fields.refresh : "";
  const payload = verifyToken(refresh, "refresh");
  if (!payload) {
    return json({ detail: "Token is invalid or expired", code: "token_not_valid" }, 401);
  }
  const now = Math.floor(Date.now() / 1000);
  const access = signToken({
    type: "access",
    username: payload.username,
    iat: now,
    exp: now + 2 * 60 * 60,
  });
  return json({ access });
}

async function handleAuth(req, method, second, rest) {
  if (method !== "POST") return methodNotAllowed(method);
  if (second === "token") {
    if (rest[0] === "refresh") return handleRefresh(req);
    if (rest.length === 0) return handleLogin(req);
  }
  return json({ detail: "Not found." }, 404);
}

function pathParts(pathname) {
  let path = pathname || "/";
  try {
    path = decodeURIComponent(path);
  } catch {
    // keep the raw path if it is not valid percent-encoding
  }
  if (path.startsWith("/.netlify/functions/api")) {
    path = path.slice("/.netlify/functions/api".length);
  } else if (path === "/api" || path.startsWith("/api/")) {
    path = path.slice(4);
  }
  path = path.replace(/^\/+/, "").replace(/\/+$/, "");
  return path ? path.split("/") : [];
}

async function handle(req, method, parts) {
  const [first, second, ...rest] = parts;

  if (!first) {
    return json({ name: "Portfolio API", content: "/api/content/" });
  }

  if (first === "auth") return handleAuth(req, method, second, rest);

  if (first === "me") {
    if (method !== "GET") return methodNotAllowed(method);
    const payload = requireStaff(req);
    return json({ id: 1, username: payload.username, is_staff: true });
  }

  if (first === "content") {
    if (method !== "GET") return methodNotAllowed(method);
    const doc = await readContent();
    return json(doc);
  }

  if (first === "profile") return handleProfile(req, method);

  if (first === "media") {
    if (method !== "GET") return methodNotAllowed(method);
    return serveMedia([second, ...rest].filter(Boolean).join("/"));
  }

  if (RESOURCE_NAMES.includes(first)) {
    return handleResource(req, method, first, second);
  }

  return json({ detail: "Not found." }, 404);
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    const method = (req.method || "GET").toUpperCase();
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: { Allow: "GET, POST, PATCH, PUT, DELETE, OPTIONS" },
      });
    }
    const parts = pathParts(url.pathname);
    return await handle(req, method, parts);
  } catch (error) {
    if (error && typeof error === "object" && error.status && error.body) {
      return json(error.body, error.status);
    }
    console.error("Portfolio API error:", error);
    return json({ detail: "Server error. Please try again." }, 500);
  }
};
