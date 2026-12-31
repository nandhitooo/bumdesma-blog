import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const serverDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

// Semua konfigurasi hanya dibaca dari env var (backend/.env, di-gitignore).
dotenv.config({ path: path.join(serverDir, ".env"), quiet: true });

function requireEnv(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `Env var ${name} belum diisi. Salin backend/.env.example menjadi backend/.env lalu lengkapi nilainya.`,
    );
  }
  return value.trim();
}

function stringEnv(name) {
  const value = process.env[name];
  return value ? value.trim() : "";
}

export const MIN_JWT_SECRET_LENGTH = 32;

// CLIENT_ORIGIN boleh memuat lebih dari satu origin dipisah koma (mis. domain
// utama dan versi www-nya). Bagian kosong dibuang supaya koma berlebih atau spasi
// tidak menghasilkan origin hantu yang tidak pernah cocok.
export function splitClientOrigins(raw) {
  return String(raw ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export const env = {
  get nodeEnv() {
    return process.env.NODE_ENV || "development";
  },
  get isProduction() {
    return this.nodeEnv === "production";
  },
  get port() {
    return Number(process.env.PORT || 4000);
  },
  get databaseUrl() {
    return requireEnv("DATABASE_URL");
  },
  get jwtSecret() {
    return requireEnv("JWT_SECRET");
  },
  // Daftar origin yang boleh mengakses API dan mengirim permintaan yang mengubah
  // data. CORS (app.js) dan originCheck (middleware/security.js) memakai daftar
  // ini.
  get clientOrigins() {
    return splitClientOrigins(requireEnv("CLIENT_ORIGIN"));
  },
  // Origin pertama. Dipertahankan supaya pemakai yang butuh satu nilai (mis. log
  // saat start di index.js) tidak perlu berubah.
  get clientOrigin() {
    return this.clientOrigins[0];
  },
  // URL publik situs untuk tautan absolut di robots.txt, sitemap.xml, feed, dan
  // pratinjau tautan. Bila tidak diisi, origin frontend pertama dipakai supaya
  // konfigurasi lama tetap berjalan.
  get publicSiteUrl() {
    const configured = stringEnv("PUBLIC_SITE_URL").replace(/\/+$/, "");
    return configured || this.clientOrigin;
  },
  // Di belakang reverse proxy (nginx, Railway, dsb.) Express perlu tahu hop
  // pertama supaya IP asli klien dipakai rate limiter. Kosong = nonaktif.
  // Nilai yang diterima: "true", "false", jumlah hop ("1"), atau nama subnet
  // yang dikenal Express ("loopback", "linklocal", "uniquelocal").
  get trustProxy() {
    const raw = stringEnv("TRUST_PROXY");
    if (!raw) return false;
    if (raw === "true") return true;
    if (raw === "false") return false;

    const hops = Number(raw);
    if (Number.isInteger(hops) && hops >= 0) return hops;
    return raw;
  },
};

// Konstanta non-rahasia.
export const AUTH_COOKIE = "bumdesma_session";
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari
export const BCRYPT_ROUNDS = 12;
export const serverDirPath = serverDir;

/* -------------------------------------------------------------------------- */
/* Validasi env                                                               */
/* -------------------------------------------------------------------------- */

// Dikumpulkan sekaligus (bukan satu per satu) supaya saat start semua masalah
// konfigurasi terlihat dalam satu pesan, lalu server berhenti sebelum listen.
// Nilai contoh di .env.example tidak boleh ikut terpakai: JWT_SECRET contoh
// panjangnya tepat 32 karakter sehingga lolos batas panjang, padahal nilainya
// publik dan bisa dipakai siapa pun untuk memalsukan token.
export function isPlaceholderValue(value) {
  return /GANTI_|CHANGE_?ME|USER:PASSWORD|NAMA_DATABASE/i.test(value);
}

// Host loopback tidak akan pernah bisa diakses perayap. Bila URL publik situs
// memakainya di produksi, sitemap.xml dan feed berisi tautan localhost.
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]", "::1"]);

function isLoopbackHost(hostname) {
  const host = String(hostname ?? "").toLowerCase();
  return LOOPBACK_HOSTS.has(host) || host.endsWith(".localhost");
}

function collectEnvProblems() {
  const problems = [];

  const databaseUrl = stringEnv("DATABASE_URL");
  if (!databaseUrl) {
    problems.push("DATABASE_URL belum diisi.");
  } else if (isPlaceholderValue(databaseUrl)) {
    problems.push(
      "DATABASE_URL masih memakai nilai contoh dari .env.example, isi kredensial database yang sebenarnya.",
    );
  } else if (!/^postgres(ql)?:\/\//i.test(databaseUrl)) {
    problems.push(
      "DATABASE_URL harus berupa URL postgresql:// (contoh: postgresql://user:password@localhost:5432/nama_database).",
    );
  }

  const jwtSecret = stringEnv("JWT_SECRET");
  if (!jwtSecret) {
    problems.push("JWT_SECRET belum diisi (buat dengan `openssl rand -hex 32`).");
  } else if (isPlaceholderValue(jwtSecret)) {
    problems.push(
      "JWT_SECRET masih memakai nilai contoh dari .env.example. Buat nilai acak baru dengan `openssl rand -hex 32`.",
    );
  } else if (jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    problems.push(
      `JWT_SECRET minimal ${MIN_JWT_SECRET_LENGTH} karakter, sekarang ${jwtSecret.length} karakter.`,
    );
  }

  // Setiap origin diperiksa dengan aturan yang sama seperti sebelum dukungan
  // multi-origin. Bila hanya ada satu origin, pesan yang muncul persis seperti
  // dulu; nilai yang bermasalah ditambahkan ke pesan hanya saat originnya lebih
  // dari satu supaya pengelola tahu mana yang salah.
  const clientOrigins = splitClientOrigins(stringEnv("CLIENT_ORIGIN"));
  if (clientOrigins.length === 0) {
    problems.push("CLIENT_ORIGIN belum diisi (contoh: http://localhost:5173).");
  } else {
    for (const clientOrigin of clientOrigins) {
      const label =
        clientOrigins.length > 1
          ? `CLIENT_ORIGIN "${clientOrigin}"`
          : "CLIENT_ORIGIN";
      let parsed = null;
      try {
        parsed = new URL(clientOrigin);
      } catch {
        parsed = null;
      }
      if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
        problems.push(
          `${label} harus URL http(s) lengkap tanpa slash di akhir (contoh: http://localhost:5173).`,
        );
      } else if (clientOrigin.endsWith("/")) {
        // Browser tidak pernah mengirim trailing slash pada header Origin,
        // sehingga nilainya tidak akan pernah cocok saat perbandingan CORS.
        problems.push(`${label} tidak boleh diakhiri slash.`);
      } else if (env.isProduction && parsed.protocol !== "https:") {
        // Cookie sesi memakai atribut Secure di produksi; origin http akan
        // membuat login tidak pernah tersimpan di browser.
        problems.push(
          `${label} harus https saat NODE_ENV=production (contoh: https://bumdesma.example.id).`,
        );
      }
    }
  }

  // URL absolut di sitemap/feed/Open Graph harus menunjuk ke domain publik,
  // bukan origin dev. Aturannya sama dengan CLIENT_ORIGIN: http(s) lengkap tanpa
  // slash di akhir, dan wajib https di produksi.
  const publicSiteUrl = stringEnv("PUBLIC_SITE_URL");
  if (publicSiteUrl) {
    let parsed = null;
    try {
      parsed = new URL(publicSiteUrl);
    } catch {
      parsed = null;
    }
    if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
      problems.push(
        "PUBLIC_SITE_URL harus URL http(s) lengkap tanpa slash di akhir (contoh: https://bumdesma.example.id).",
      );
    } else if (publicSiteUrl.endsWith("/")) {
      problems.push("PUBLIC_SITE_URL tidak boleh diakhiri slash.");
    } else if (env.isProduction && parsed.protocol !== "https:") {
      problems.push(
        "PUBLIC_SITE_URL harus https saat NODE_ENV=production (contoh: https://bumdesma.example.id).",
      );
    }
  }

  // PUBLIC_SITE_URL kosong berarti getter publicSiteUrl memakai origin pertama
  // CLIENT_ORIGIN, jadi nilai efektifnya tetap diperiksa. Host lokal di produksi
  // membuat sitemap.xml, feed, dan pratinjau tautan menunjuk localhost yang tidak
  // bisa diakses perayap maupun pengunjung.
  if (env.isProduction) {
    if (!publicSiteUrl) {
      console.warn(
        "PUBLIC_SITE_URL belum diisi padahal NODE_ENV=production. URL absolut di sitemap.xml, feed, dan pratinjau tautan akan memakai origin pertama CLIENT_ORIGIN; pastikan origin itu domain asli atau isi PUBLIC_SITE_URL.",
      );
    }

    let effectivePublicUrl = null;
    try {
      effectivePublicUrl = new URL(publicSiteUrl || clientOrigins[0] || "");
    } catch {
      effectivePublicUrl = null;
    }
    if (effectivePublicUrl && isLoopbackHost(effectivePublicUrl.hostname)) {
      problems.push(
        `URL publik situs masih memakai host lokal (${effectivePublicUrl.hostname}). Isi PUBLIC_SITE_URL dengan domain asli, contoh https://bumdesma.example.id, supaya sitemap.xml tidak mengindeks localhost.`,
      );
    }
  }

  // TRUST_PROXY=true mempercayai header X-Forwarded-For dari mana pun, sehingga
  // klien bisa memalsukan IP-nya untuk menghindari rate limiter.
  if (env.isProduction && stringEnv("TRUST_PROXY") === "true") {
    problems.push(
      "TRUST_PROXY=true tidak diizinkan saat NODE_ENV=production. Isi jumlah hop (contoh: 1) atau nama subnet (contoh: loopback).",
    );
  }

  return problems;
}

// Tanpa TRUST_PROXY, req.ip adalah IP soket — yaitu reverse proxy-nya, bukan
// klien. Akibatnya semua klien terlihat sebagai satu IP oleh rate limiter.
// Keadaan ini tidak boleh menghentikan server (deploy tanpa proxy tetap sah),
// jadi cukup diperingatkan sekali saat start.
function warnTrustProxyInProduction() {
  if (env.isProduction && !stringEnv("TRUST_PROXY")) {
    console.warn(
      "TRUST_PROXY belum diisi padahal NODE_ENV=production. Bila server berada di belakang reverse proxy, semua klien akan dianggap satu IP sehingga rate limiter bisa ikut memblokir pengguna lain. Isi TRUST_PROXY dengan jumlah hop (contoh: 1) atau nama subnet tepercaya (contoh: loopback).",
    );
  }
}

export function validateEnv() {
  warnTrustProxyInProduction();
  const problems = collectEnvProblems();
  if (problems.length > 0) {
    throw new Error(
      `Konfigurasi env tidak valid (backend/.env):\n- ${problems.join("\n- ")}`,
    );
  }
}
