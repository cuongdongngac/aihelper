/**
 * Boc tach prompt-clinical-guidelines.md (16 nhom file 14-29, 72 prompt YT.129-YT.200)
 * va seed vao Supabase.
 *
 * Cach dung:
 *   node scripts/seed-clinical.mjs            -> tao supabase/seed-clinical.sql + seed truc tiep neu co secret key
 *   node scripts/seed-clinical.mjs --sql-only -> chi tao supabase/seed-clinical.sql
 *
 * Seed truc tiep can secret key (vuot RLS) dat trong .env.local:
 *   SUPABASE_SECRET_KEY="sb_secret_..."
 * Neu khong co key, hay chay file supabase/seed-clinical.sql trong Supabase SQL Editor.
 *
 * Quy uoc danh so lai (tranh dung do voi du lieu cu):
 * - DB hien co: 13 nhom YT (order 1-13) + 7 nhom GL (order 14-20),
 *   128 prompt YT (order 1-128) + 60 prompt GL (order 129-188).
 * - File nay co so nhom file 14-29 (trung so voi nhom GL) nen duoc anh xa sang
 *   16 nhom DB moi co order_index 21-36 (order = fileNo + 7).
 * - Prompt giu nguyen ma YT.129-YT.200 trong title (khong trung YT.1-128, khong
 *   trung GL.x), nhung order_index = num + 60 (189-260) de khong dung GL 129-188.
 * - Chay lai an toan: chi xoa prompt co order_index 189-260, khong dung toi YT cu / GL.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SQL_ONLY = process.argv.includes("--sql-only");

// fileNo: so nhom trong file md (14-29). order: order_index trong DB (21-36).
const GROUPS = [
  { fileNo: 14, order: 21, name: "Tầm soát tim mạch và nội tiết – chuyển hóa", slug: "tam-soat-tim-mach-noi-tiet" },
  { fileNo: 15, order: 22, name: "Tầm soát ung thư, tiêu hóa và da liễu", slug: "tam-soat-ung-thu-tieu-hoa-da-lieu" },
  { fileNo: 16, order: 23, name: "Tầm soát sinh dục – tiết niệu và quần thể đặc biệt", slug: "tam-soat-sinh-duc-quan-the-dac-biet" },
  { fileNo: 17, order: 24, name: "Dự phòng biến cố tim mạch, đột quỵ và huyết khối", slug: "du-phong-tim-mach-dot-quy-huyet-khoi" },
  { fileNo: 18, order: 25, name: "Dự phòng nhiễm trùng, tiêm chủng, sản – lão khoa", slug: "du-phong-nhiem-trung-san-lao-khoa" },
  { fileNo: 19, order: 26, name: "Điều trị tăng huyết áp và bệnh tim mạch nội khoa", slug: "dieu-tri-tha-tim-mach-noi-khoa" },
  { fileNo: 20, order: 27, name: "Quản lý đái tháo đường và bệnh nội tiết", slug: "quan-ly-dai-thao-duong-noi-tiet" },
  { fileNo: 21, order: 28, name: "Quản lý bệnh hô hấp và tai mũi họng", slug: "quan-ly-ho-hap-tai-mui-hong" },
  { fileNo: 22, order: 29, name: "Quản lý tiêu hóa, gan mật và viêm gan virus", slug: "quan-ly-tieu-hoa-gan-mat-viem-gan" },
  { fileNo: 23, order: 30, name: "Quản lý cơ xương khớp, da liễu và đau mạn tính", slug: "quan-ly-co-xuong-khop-da-lieu-dau" },
  { fileNo: 24, order: 31, name: "Quản lý nhiễm khuẩn ngoại trú và bệnh lây qua đường tình dục", slug: "nhiem-khuan-ngoai-tru-sti" },
  { fileNo: 25, order: 32, name: "Sức khỏe tâm thần, hành vi và lão khoa chuyên sâu", slug: "tam-than-hanh-vi-lao-khoa-chuyen-sau" },
  { fileNo: 26, order: 33, name: "Sức khỏe phụ nữ, KHHGĐ và theo dõi sau ung thư", slug: "suc-khoe-phu-nu-khhgd-sau-ung-thu" },
  { fileNo: 27, order: 34, name: "Chăm sóc tiền thụ thai và quản lý tiền sản", slug: "tien-thu-thai-quan-ly-tien-san" },
  { fileNo: 28, order: 35, name: "Bệnh nội khoa và biến chứng trong thai kỳ", slug: "benh-noi-khoa-bien-chung-thai-ky" },
  { fileNo: 29, order: 36, name: "Chuyển dạ, cấp cứu sản khoa và chăm sóc hậu sản", slug: "chuyen-da-cap-cuu-san-hau-san" },
];

const ORDER_OFFSET = 60; // YT.129 -> 189, YT.200 -> 260
const ORDER_MIN = 129 + ORDER_OFFSET; // 189
const ORDER_MAX = 200 + ORDER_OFFSET; // 260
const NUM_MIN = 129;
const NUM_MAX = 200;

// Tu khoa trong [ngoac] cho thay can dinh kem/dan tai lieu vao AI.
const ATTACH_KEYWORDS = [
  "dán", "bảng", "ảnh", "văn bản", "ghi chép", "số liệu",
  "danh sách", "tài liệu", "file", "phiếu", "hình",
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
  return `Dán vào AI: ${hits.join("; ")}`;
}

function parsePromptFile() {
  const mdPath = join(ROOT, "prompt-clinical-guidelines.md");
  if (!existsSync(mdPath)) throw new Error("Không tìm thấy prompt-clinical-guidelines.md trong thư mục dự án.");
  const text = readFileSync(mdPath, "utf8");

  // Cat file theo "#### NHÓM <n>. <ten>" (file dung 4 dau #).
  const headerRe = /^#### NHÓM (\d+)\.\s*(.+)$/gm;
  const headers = [...text.matchAll(headerRe)];
  if (headers.length !== 16) {
    throw new Error(`Cần đúng 16 nhóm, nhưng tìm thấy ${headers.length}.`);
  }

  const prompts = [];
  headers.forEach((h, gi) => {
    const groupNo = Number(h[1]);
    const rawName = norm(h[2]);
    const start = (h.index ?? 0) + h[0].length;
    const end = gi + 1 < headers.length ? (headers[gi + 1].index ?? text.length) : text.length;
    const section = text.slice(start, end);

    // Moi prompt bat dau bang "**YT.<n>. <tieu de>**".
    const re = /\*\*YT\.(\d+)\.\s*([\s\S]+?)\*\*/g;
    const matches = [...section.matchAll(re)];
    console.log(`Nhóm file ${groupNo} (DB order ${groupNo + 7}): ${rawName} — ${matches.length} prompt`);
    matches.forEach((m, mi) => {
      const num = Number(m[1]);
      const title = unescape(m[2]);
      const blockStart = (m.index ?? 0) + m[0].length;
      const blockEnd = mi + 1 < matches.length ? (matches[mi + 1].index ?? section.length) : section.length;
      const block = norm(section.slice(blockStart, blockEnd));

      const dk = block.indexOf("*Dùng khi:");
      if (dk === -1) throw new Error(`Thiếu "Dùng khi" ở YT.${num}.`);
      const content = unescape(norm(block.slice(0, dk)).replace(/^"|"$/g, ""));
      const usageRaw = block.slice(dk + "*Dùng khi:".length);
      const usageEnd = usageRaw.indexOf("*");
      const usage = unescape(usageEnd === -1 ? usageRaw : usageRaw.slice(0, usageEnd));
      if (!content || !usage) throw new Error(`Nội dung rỗng ở YT.${num}.`);

      prompts.push({
        num,
        groupNo,
        title: `YT.${num}. ${title}`,
        prompt_content: content,
        guide_text: `Dùng khi: ${usage}`,
        required_docs: extractRequiredDocs(content),
      });
    });
  });

  // Kiem tra du 72 prompt, so thu tu lien tuc 129..200.
  const nums = prompts.map((p) => p.num).sort((a, b) => a - b);
  if (nums.length !== 72 || nums.some((n, i) => n !== NUM_MIN + i)) {
    throw new Error(`Cần đủ YT.129–YT.200 (72 prompt), thực tế bóc được ${nums.length} prompt.`);
  }
  // Kiem tra nhom file 14..29 lien tuc.
  const fileNos = [...new Set(prompts.map((p) => p.groupNo))].sort((a, b) => a - b);
  if (fileNos.length !== 16 || fileNos.some((n, i) => n !== 14 + i)) {
    throw new Error(`Nhóm file phải là 14–29 liên tục, thực tế: ${fileNos.join(",")}.`);
  }
  return prompts.sort((a, b) => a.num - b.num);
}

const sqlStr = (v) =>
  v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;

function buildSeedSql(prompts) {
  const byFileNo = new Map(GROUPS.map((g) => [g.fileNo, g]));
  const lines = [];
  lines.push("-- ============================================================");
  lines.push("-- Seed 16 nhóm + 72 prompt lâm sàng (YT.129–YT.200) — TỰ ĐỘNG SINH RA");
  lines.push("-- Nguồn: prompt-clinical-guidelines.md | Sinh bởi: node scripts/seed-clinical.mjs");
  lines.push("-- Chạy trong Supabase Dashboard → SQL Editor. An toàn chạy lại.");
  lines.push("-- Nhóm file 14–29 → danh mục DB order 21–36; prompt order_index 189–260.");
  lines.push("-- Không đụng tới 13 nhóm YT cũ (1–13), 7 nhóm GL (14–20),");
  lines.push("-- 128 prompt YT.1–YT.128 (order 1–128), 60 prompt GL (order 129–188).");
  lines.push("-- ============================================================");
  lines.push("");
  lines.push("-- 1. Dọn dữ liệu seed clinical cũ để chạy lại an toàn");
  lines.push(`DELETE FROM public.prompt_categories WHERE prompt_id IN (SELECT id FROM public.prompts WHERE title LIKE 'YT.%' AND order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX});`);
  lines.push(`DELETE FROM public.prompts WHERE title LIKE 'YT.%' AND order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX};`);
  lines.push("");
  lines.push("-- 2. Danh mục (16 nhóm mới, order 21-36)");
  lines.push("INSERT INTO public.categories (name, slug, order_index) VALUES");
  lines.push(GROUPS.map((g) => `  (${sqlStr(g.name)}, ${sqlStr(g.slug)}, ${g.order})`).join(",\n"));
  lines.push("ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, order_index = EXCLUDED.order_index;");
  lines.push("");
  lines.push("-- 3. Prompts (72 câu lệnh, order_index 189-260)");
  lines.push("INSERT INTO public.prompts (title, prompt_content, guide_text, required_docs, recommended_ai, is_published, order_index) VALUES");
  lines.push(prompts.map((p) =>
    `  (${sqlStr(p.title)}, ${sqlStr(p.prompt_content)}, ${sqlStr(p.guide_text)}, ${sqlStr(p.required_docs)}, 'ChatGPT, Gemini', true, ${p.num + ORDER_OFFSET})`
  ).join(",\n") + ";");
  lines.push("");
  lines.push("-- 4. Liên kết prompt ↔ danh mục");
  lines.push("CREATE TEMP TABLE seed_map_clinical (ord INT PRIMARY KEY, slug TEXT);");
  lines.push("INSERT INTO seed_map_clinical (ord, slug) VALUES");
  lines.push(prompts.map((p) => `  (${p.num + ORDER_OFFSET}, ${sqlStr(byFileNo.get(p.groupNo).slug)})`).join(",\n") + ";");
  lines.push("INSERT INTO public.prompt_categories (prompt_id, category_id)");
  lines.push("SELECT pr.id, c.id");
  lines.push("FROM public.prompts pr");
  lines.push("JOIN seed_map_clinical m ON m.ord = pr.order_index");
  lines.push("JOIN public.categories c ON c.slug = m.slug");
  lines.push(`WHERE pr.title LIKE 'YT.%' AND pr.order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX}`);
  lines.push("ON CONFLICT DO NOTHING;");
  lines.push("DROP TABLE seed_map_clinical;");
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
    console.log("\nKhông có service-role key nên bỏ qua seed trực tiếp.");
    console.log("Hãy chạy file supabase/seed-clinical.sql trong Supabase SQL Editor,");
    console.log('hoặc thêm SUPABASE_SECRET_KEY vào .env.local rồi chạy lại "npm run seed:clinical".');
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

  console.log("\nĐang seed trực tiếp vào Supabase…");
  // Don du lieu clinical cu (order 189-260). Khong dung toi YT cu / GL.
  // prompt_categories co ON DELETE CASCADE theo prompt_id nen xoa prompt la du.
  const stale = await api(`prompts?select=id&and=(order_index.gte.${ORDER_MIN},order_index.lte.${ORDER_MAX})`);
  if (stale.length > 0) {
    const ids = stale.map((r) => r.id).join(",");
    await api(`prompts?id=in.(${ids})`, { method: "DELETE" });
    console.log(`Đã dọn ${stale.length} prompt clinical cũ (order ${ORDER_MIN}-${ORDER_MAX}).`);
  }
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
      order_index: p.num + ORDER_OFFSET,
    }))),
  });
  // Lien ket.
  const byFileNo = new Map(GROUPS.map((g) => [g.fileNo, g.slug]));
  const groupByNum = new Map(prompts.map((p) => [p.num, p.groupNo]));
  await api("prompt_categories", {
    method: "POST",
    body: JSON.stringify(rows.map((r) => ({
      prompt_id: r.id,
      category_id: catBySlug.get(byFileNo.get(groupByNum.get(r.order_index - ORDER_OFFSET))),
    }))),
  });
  console.log(`Đã seed trực tiếp: ${GROUPS.length} danh mục + ${rows.length} prompt clinical.`);
  // Kiem chung nhanh.
  const ytCount = await api("prompts?title=like.YT.*&select=id");
  const glCount = await api("prompts?title=like.GL.*&select=id");
  const catCount = await api("categories?select=id");
  console.log(`Kiểm chứng trong DB: ${catCount.length} danh mục, ${ytCount.length} prompt YT, ${glCount.length} prompt GL.`);
  return true;
}

async function main() {
  const prompts = parsePromptFile();
  console.log(`\nBóc tách xong: ${prompts.length} prompt YT.${Math.min(...prompts.map((p) => p.num))}–YT.${Math.max(...prompts.map((p) => p.num))}.`);
  const withDocs = prompts.filter((p) => p.required_docs).length;
  console.log(`Prompt có khối "Tài liệu cần chuẩn bị": ${withDocs}.`);

  const warn = prompts.filter((p) => /[\\]/.test(p.title + p.prompt_content + p.guide_text));
  if (warn.length > 0) console.log(`Cảnh báo: ${warn.length} prompt chứa ký tự backslash.`);

  const sql = buildSeedSql(prompts);
  const sqlPath = join(ROOT, "supabase", "seed-clinical.sql");
  writeFileSync(sqlPath, sql, "utf8");
  console.log(`Đã ghi ${(sql.length / 1024).toFixed(0)} KB vào supabase/seed-clinical.sql.`);

  if (!SQL_ONLY) {
    await seedDirect(prompts, loadEnv());
  }
}

main().catch((e) => {
  console.error("LỖI:", e.message);
  process.exit(1);
});
