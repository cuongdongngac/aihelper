/**
 * Boc tach prompt-guideline-2020.md (7 nhom, 60 prompt GL.1-GL.60) va seed vao Supabase.
 *
 * Cach dung:
 *   node scripts/seed-guideline.mjs            -> tao supabase/seed-guideline.sql + seed truc tiep neu co secret key
 *   node scripts/seed-guideline.mjs --sql-only -> chi tao supabase/seed-guideline.sql
 *
 * Seed truc tiep can secret key (vuot RLS) dat trong .env.local:
 *   SUPABASE_SECRET_KEY="sb_secret_..."
 * Neu khong co key, hay chay file supabase/seed-guideline.sql trong Supabase SQL Editor.
 *
 * Quy uoc:
 * - 7 nhom moi co order_index 14-20, nam sau 13 nhom YT cu.
 * - Prompt GL.n co order_index = 128 + n (129-188), khong dung do voi YT.1-YT.128.
 * - Moi prompt_content duoc tu dong them tien to GUIDELINE_RULE o dau de AI khu tru
 *   vao dung cuon sach (do chua co RAG, day la chi dan dinh huong, khong dam bao
 *   trich dan nguyen van tung trang).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SQL_ONLY = process.argv.includes("--sql-only");

// Tien to rule chung, gan vao DAU moi prompt GL khi seed.
const GUIDELINE_RULE =
  "NGUYÊN TẮC BẮT BUỘC: chỉ trả lời dựa trên cuốn Current Practice Guidelines in " +
  "Primary Care 2020 (Jacob A. David, McGraw Hill). Nếu nội dung hỏi không có trong sách, " +
  "hãy nói rõ 'sách 2020 không đề cập' và gợi ý nguồn đối chiếu (phác đồ Bộ Y tế hiện hành), " +
  "không được bịa đặt. ";

const GROUPS = [
  { order: 14, name: "Sàng lọc người lớn", slug: "sang-loc-nguoi-lon" },
  { order: 15, name: "Dự phòng, vaccine và phòng biến cố", slug: "du-phong-vaccine" },
  { order: 16, name: "Quản lý bệnh người lớn", slug: "quan-ly-benh-nguoi-lon" },
  { order: 17, name: "Sức khỏe tâm thần, hành vi và nghiện chất", slug: "tam-than-nghien-chat" },
  { order: 18, name: "Bệnh truyền nhiễm, HIV, lao, viêm gan, STI", slug: "truyen-nhiem-hiv-lao" },
  { order: 19, name: "Mẹ, trẻ em, vị thành niên và sơ sinh", slug: "me-tre-so-sinh" },
  { order: 20, name: "Người cao tuổi, đa bệnh và chăm sóc giảm nhẹ", slug: "nguoi-cao-tuoi" },
];

const ORDER_OFFSET = 128;

// Tu khoa trong [ngoac] cho thay can dinh kem/dan tai lieu vao AI.
const ATTACH_KEYWORDS = [
  "dan", "bang", "anh", "van ban", "ghi chep", "so lieu",
  "danh sach", "tai lieu", "file", "phieu", "hinh",
];

const norm = (s) =>
  (s ?? "").replace(/\s+/g, " ").trim();

// Bo escape markdown \[ \] -> [ ] de hien thi va highlight dung.
const unescape = (s) => norm(s).replace(/\\([[\]])/g, "$1");

function extractRequiredDocs(content) {
  const placeholders = [...content.matchAll(/\[[^\]]+\]/g)].map((m) => m[0]);
  const hits = [...new Set(placeholders.filter((p) => {
    const low = p.toLowerCase();
    return ATTACH_KEYWORDS.some((k) => low.includes(k));
  }))];
  if (hits.length === 0) return null;
  return `Dan vao AI: ${hits.join("; ")}`;
}

function parsePromptFile() {
  const mdPath = join(ROOT, "prompt-guideline-2020.md");
  if (!existsSync(mdPath)) throw new Error("Khong tim thay prompt-guideline-2020.md trong thu muc du an.");
  const text = readFileSync(mdPath, "utf8");

  // Cat file theo "## NHOM <n>. <ten>".
  const headerRe = /^## NHÓM (\d+)\.\s*(.+)$/gm;
  const headers = [...text.matchAll(headerRe)];
  if (headers.length !== 7) {
    throw new Error(`Can dung 7 nhom, nhung tim thay ${headers.length}.`);
  }

  const prompts = [];
  headers.forEach((h, gi) => {
    const groupNo = Number(h[1]);
    const rawName = norm(h[2]);
    const start = (h.index ?? 0) + h[0].length;
    const end = gi + 1 < headers.length ? (headers[gi + 1].index ?? text.length) : text.length;
    const section = text.slice(start, end);
    console.log(`Nhom ${groupNo}: ${rawName}`);

    // Moi prompt bat dau bang "**GL.<n>. <tieu de>**".
    const re = /\*\*GL\.(\d+)\.\s*([\s\S]+?)\*\*/g;
    const matches = [...section.matchAll(re)];
    matches.forEach((m, mi) => {
      const num = Number(m[1]);
      const title = unescape(m[2]);
      const blockStart = (m.index ?? 0) + m[0].length;
      const blockEnd = mi + 1 < matches.length ? (matches[mi + 1].index ?? section.length) : section.length;
      const block = norm(section.slice(blockStart, blockEnd));

      const dk = block.indexOf("*Dùng khi:");
      if (dk === -1) throw new Error(`Thieu "Dung khi" o GL.${num}.`);
      const content = unescape(norm(block.slice(0, dk)).replace(/^"|"$/g, ""));
      const usageRaw = block.slice(dk + "*Dùng khi:".length);
      const usageEnd = usageRaw.indexOf("*");
      const usage = norm(usageEnd === -1 ? usageRaw : usageRaw.slice(0, usageEnd));
      if (!content || !usage) throw new Error(`Noi dung rong o GL.${num}.`);

      prompts.push({
        num,
        groupNo,
        title: `GL.${num}. ${title}`,
        prompt_content: GUIDELINE_RULE + content,
        guide_text: `Dùng khi: ${usage}`,
        required_docs: extractRequiredDocs(content),
      });
    });
  });

  // Kiem tra du 60 prompt, so thu tu lien tuc 1..60.
  const nums = prompts.map((p) => p.num).sort((a, b) => a - b);
  if (nums.length !== 60 || nums.some((n, i) => n !== i + 1)) {
    throw new Error(`Can du GL.1-GL.60, thuc te boc duoc ${nums.length} prompt.`);
  }
  return prompts.sort((a, b) => a.num - b.num);
}

const sqlStr = (v) =>
  v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;

function buildSeedSql(prompts) {
  const byGroup = new Map(GROUPS.map((g) => [g.order, g]));
  const lines = [];
  lines.push("-- ============================================================");
  lines.push("-- Seed 7 nhom + 60 prompt (GL.1-GL.60) — TU DONG SINH RA");
  lines.push("-- Nguon: prompt-guideline-2020.md | Sinh boi: node scripts/seed-guideline.mjs");
  lines.push("-- Chay trong Supabase Dashboard -> SQL Editor. An toan chay lai.");
  lines.push("-- Khong dung cham toi 13 nhom + 128 prompt YT cu.");
  lines.push("-- ============================================================");
  lines.push("");
  lines.push("-- 1. Don du lieu seed GL cu de chay lai an toan");
  lines.push("DELETE FROM public.prompt_categories WHERE prompt_id IN (SELECT id FROM public.prompts WHERE title LIKE 'GL.%');");
  lines.push("DELETE FROM public.prompts WHERE title LIKE 'GL.%';");
  lines.push("");
  lines.push("-- 2. Danh muc (7 nhom moi, order 14-20)");
  lines.push("INSERT INTO public.categories (name, slug, order_index) VALUES");
  lines.push(GROUPS.map((g) => `  (${sqlStr(g.name)}, ${sqlStr(g.slug)}, ${g.order})`).join(",\n"));
  lines.push("ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, order_index = EXCLUDED.order_index;");
  lines.push("");
  lines.push("-- 3. Prompts (60 cau lenh, order_index 129-188)");
  lines.push("INSERT INTO public.prompts (title, prompt_content, guide_text, required_docs, recommended_ai, is_published, order_index) VALUES");
  lines.push(prompts.map((p) =>
    `  (${sqlStr(p.title)}, ${sqlStr(p.prompt_content)}, ${sqlStr(p.guide_text)}, ${sqlStr(p.required_docs)}, 'ChatGPT, Gemini', true, ${ORDER_OFFSET + p.num})`
  ).join(",\n") + ";");
  lines.push("");
  lines.push("-- 4. Lien ket prompt <-> danh muc");
  lines.push("CREATE TEMP TABLE seed_map_gl (ord INT PRIMARY KEY, slug TEXT);");
  lines.push("INSERT INTO seed_map_gl (ord, slug) VALUES");
  lines.push(prompts.map((p) => `  (${ORDER_OFFSET + p.num}, ${sqlStr(byGroup.get(p.groupNo).slug)})`).join(",\n") + ";");
  lines.push("INSERT INTO public.prompt_categories (prompt_id, category_id)");
  lines.push("SELECT pr.id, c.id");
  lines.push("FROM public.prompts pr");
  lines.push("JOIN seed_map_gl m ON m.ord = pr.order_index");
  lines.push("JOIN public.categories c ON c.slug = m.slug");
  lines.push("WHERE pr.title LIKE 'GL.%'");
  lines.push("ON CONFLICT DO NOTHING;");
  lines.push("DROP TABLE seed_map_gl;");
  lines.push("");
  return lines.join("\n");
}

function loadEnv() {
  const env = { ...process.env };
  const envPath = join(ROOT, ".env.local");
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Za-z_][\w]*)\s*=\s*"?([^"\r\n]*)"?\s*$/);
      if (m && !(m[1] in env)) env[m[1]] = m[2];
    }
  }
  return env;
}

async function seedDirect(prompts, env) {
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  const serviceKey =
    env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SERVICE_KEY ?? env.SERVICE_ROLE_KEY ?? "";
  if (!url || !serviceKey) {
    console.log("\nKhong co secret key nen bo qua seed truc tiep.");
    console.log("Hay chay file supabase/seed-guideline.sql trong Supabase SQL Editor,");
    console.log('hoac them SUPABASE_SECRET_KEY vao .env.local roi chay lai "npm run seed:guideline".');
    return false;
  }
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=representation",
  };
  const api = async (path, options = {}) => {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers, ...options });
    if (!r.ok) throw new Error(`${options.method ?? "GET"} ${path} -> ${r.status}: ${await r.text()}`);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };

  console.log("\nDang seed truc tiep vao Supabase…");
  // Don du lieu GL cu (prompt seed truoc). Khong dung toi prompt YT.
  await api("prompts?title=like.GL.*", { method: "DELETE" });
  // Danh muc (upsert theo slug).
  await api("categories?on_conflict=slug", {
    method: "POST",
    body: JSON.stringify(GROUPS.map((g) => ({ name: g.name, slug: g.slug, order_index: g.order }))),
  });
  const cats = await api("categories?select=id,slug");
  const catBySlug = new Map(cats.map((c) => [c.slug, c.id]));
  // Prompts.
  const rows = await api("prompts", {
    method: "POST",
    headers: { ...headers, Prefer: "return=representation" },
    body: JSON.stringify(prompts.map((p) => ({
      title: p.title,
      prompt_content: p.prompt_content,
      guide_text: p.guide_text,
      required_docs: p.required_docs,
      recommended_ai: "ChatGPT, Gemini",
      is_published: true,
      order_index: ORDER_OFFSET + p.num,
    }))),
  });
  // Lien ket.
  const byGroup = new Map(GROUPS.map((g) => [g.order, g.slug]));
  const byNum = new Map(prompts.map((p) => [p.num, p.groupNo]));
  await api("prompt_categories", {
    method: "POST",
    body: JSON.stringify(rows.map((r) => ({
      prompt_id: r.id,
      category_id: catBySlug.get(byGroup.get(byNum.get(r.order_index - ORDER_OFFSET))),
    }))),
  });
  console.log(`Da seed truc tiep: ${GROUPS.length} danh muc + ${rows.length} prompt GL.`);
  // Kiem chung nhanh.
  const glCount = await api("prompts?title=like.GL.*&select=id");
  const ytCount = await api("prompts?title=like.YT.*&select=id");
  console.log(`Kiem chung trong DB: ${ytCount.length} prompt YT + ${glCount.length} prompt GL.`);
  return true;
}

async function main() {
  const prompts = parsePromptFile();
  console.log(`\nBoc tach xong: ${prompts.length} prompt, nhom ${Math.min(...prompts.map((p) => p.groupNo))}-${Math.max(...prompts.map((p) => p.groupNo))}.`);
  const withDocs = prompts.filter((p) => p.required_docs).length;
  console.log(`Prompt co khoi "Tai lieu can chuan bi": ${withDocs}.`);

  const sql = buildSeedSql(prompts);
  const sqlPath = join(ROOT, "supabase", "seed-guideline.sql");
  writeFileSync(sqlPath, sql, "utf8");
  console.log(`Da ghi ${(sql.length / 1024).toFixed(0)} KB vao supabase/seed-guideline.sql.`);

  if (!SQL_ONLY) {
    await seedDirect(prompts, loadEnv());
  }
}

main().catch((e) => {
  console.error("LOI:", e.message);
  process.exit(1);
});
