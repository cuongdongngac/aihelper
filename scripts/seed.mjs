/**
 * Bóc tách prompt.md (13 nhóm, 128 prompt YT.1–YT.128) và seed vào Supabase.
 *
 * Cách dùng:
 *   node scripts/seed.mjs            -> tạo supabase/seed.sql + seed trực tiếp nếu có service-role key
 *   node scripts/seed.mjs --sql-only -> chỉ tạo supabase/seed.sql
 *
 * Seed trực tiếp cần key service-role (vượt RLS) đặt trong .env.local:
 *   SUPABASE_SERVICE_ROLE_KEY="sb_secret_..."
 * Nếu không có key, hãy chạy file supabase/seed.sql trong Supabase SQL Editor.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SQL_ONLY = process.argv.includes("--sql-only");

// Tên hiển thị chuẩn của 13 nhóm (viết thường hóa từ tiêu đề trong prompt.md).
const GROUPS = [
  { order: 1, name: "Tra cứu, tóm tắt và tự học chuyên môn", slug: "tra-cuu-tu-hoc-chuyen-mon" },
  { order: 2, name: "Giải thích cho người dân hiểu", slug: "giai-thich-cho-nguoi-dan" },
  { order: 3, name: "Truyền thông giáo dục sức khỏe", slug: "truyen-thong-giao-duc-suc-khoe" },
  { order: 4, name: "Tiêm chủng mở rộng", slug: "tiem-chung-mo-rong" },
  { order: 5, name: "Chăm sóc bà mẹ và trẻ em", slug: "cham-soc-ba-me-tre-em" },
  { order: 6, name: "Quản lý bệnh mãn tính (tăng huyết áp, đái tháo đường)", slug: "quan-ly-benh-man-tinh" },
  { order: 7, name: "Sức khỏe tâm thần và lối sống lành mạnh", slug: "suc-khoe-tam-than-loi-song" },
  { order: 8, name: "Sơ cứu và phòng chống tai nạn thương tích", slug: "so-cuu-tai-nan-thuong-tich" },
  { order: 9, name: "Phòng chống dịch và vệ sinh môi trường", slug: "phong-chong-dich-ve-sinh-moi-truong" },
  { order: 10, name: "Khám chữa bệnh và BHYT tại trạm", slug: "kham-chua-benh-bhyt" },
  { order: 11, name: "Y tế trường học", slug: "y-te-truong-hoc" },
  { order: 12, name: "Sổ sách, số liệu và báo cáo", slug: "so-sach-so-lieu-bao-cao" },
  { order: 13, name: "Hành chính, họp hành và nhân sự trạm", slug: "hanh-chinh-nhan-su-tram" },
];

// Từ khóa trong [ngoặc] cho thấy cần đính kèm/dán tài liệu vào AI.
const ATTACH_KEYWORDS = [
  "dán", "bảng", "ảnh", "văn bản", "ghi chép", "số liệu",
  "danh sách", "tài liệu", "file", "phiếu", "hình",
];

const norm = (s) =>
  (s ?? "").replace(/\s+/g, " ").trim();

// Tab lớn theo order (gương luật tabOf trong lib/themes.ts).
const tabForOrder = (order) =>
  order <= 13 ? "tram" : order >= 37 ? "ubnd-xa" : "chuyen-mon";

// Bỏ escape markdown \[ \] -> [ ] để hiển thị và highlight đúng.
const unescape = (s) => norm(s).replace(/\\([[\]])/g, "$1");

function stripSourceRef(usage) {
  // Bỏ "(Gốc: ...)" / "(Gợi ý từ ...)" ở cuối — chỉ còn nội dung cho người dùng.
  return norm(usage).replace(/\s*\((Gốc[^)]*|Gợi ý từ[^)]*)\)\s*$/, "");
}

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
  const mdPath = ["prompt.md", "prompts.md"]
    .map((f) => join(ROOT, f))
    .find((p) => existsSync(p));
  if (!mdPath) throw new Error("Không tìm thấy prompt.md trong thư mục dự án.");
  const text = readFileSync(mdPath, "utf8");

  // Cắt file theo "## NHÓM <n>. <tên>".
  const headerRe = /^## NHÓM (\d+)\.\s*(.+)$/gm;
  const headers = [...text.matchAll(headerRe)];
  if (headers.length !== 13) {
    throw new Error(`Cần đúng 13 nhóm, nhưng tìm thấy ${headers.length}.`);
  }

  const prompts = [];
  headers.forEach((h, gi) => {
    const groupNo = Number(h[1]);
    const rawName = norm(h[2]);
    const start = (h.index ?? 0) + h[0].length;
    const end = gi + 1 < headers.length ? (headers[gi + 1].index ?? text.length) : text.length;
    const section = text.slice(start, end);
    console.log(`Nhóm ${groupNo}: ${rawName}`);

    // Mỗi prompt bắt đầu bằng "**YT.<n>. <tiêu đề>**".
    const re = /\*\*YT\.(\d+)\.\s*([\s\S]+?)\*\*/g;
    const matches = [...section.matchAll(re)];
    matches.forEach((m, mi) => {
      const num = Number(m[1]);
      const title = unescape(m[2]);
      const blockStart = (m.index ?? 0) + m[0].length;
      const blockEnd = mi + 1 < matches.length ? (matches[mi + 1].index ?? section.length) : section.length;
      // Chuẩn hóa khoảng trắng trước để chịu được xuống dòng giữa câu (kể cả giữa "Dùng khi:").
      const block = norm(section.slice(blockStart, blockEnd));

      const dk = block.indexOf("*Dùng khi:");
      if (dk === -1) throw new Error(`Thiếu "Dùng khi" ở YT.${num}.`);
      const content = unescape(norm(block.slice(0, dk)).replace(/^"|"$/g, ""));
      const usageRaw = block.slice(dk + "*Dùng khi:".length);
      const usageEnd = usageRaw.indexOf("*");
      const usage = stripSourceRef(unescape(usageEnd === -1 ? usageRaw : usageRaw.slice(0, usageEnd)));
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

  // Kiểm tra đủ 128 prompt, số thứ tự liên tục 1..128.
  const nums = prompts.map((p) => p.num).sort((a, b) => a - b);
  if (nums.length !== 128 || nums.some((n, i) => n !== i + 1)) {
    throw new Error(`Cần đủ YT.1–YT.128, thực tế bóc được ${nums.length} prompt.`);
  }
  return prompts.sort((a, b) => a.num - b.num);
}

const sqlStr = (v) =>
  v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;

function buildSeedSql(prompts) {
  const byGroup = new Map(GROUPS.map((g) => [g.order, g]));
  const lines = [];
  lines.push("-- ============================================================");
  lines.push("-- Seed 13 nhóm + 128 prompt (YT.1–YT.128) — TỰ ĐỘNG SINH RA");
  lines.push("-- Nguồn: prompt.md | Sinh bởi: node scripts/seed.mjs");
  lines.push("-- Chạy trong Supabase Dashboard → SQL Editor. An toàn chạy lại.");
  lines.push("-- ============================================================");
  lines.push("");
  lines.push("-- 1. Dọn dữ liệu mẫu cũ + dữ liệu seed cũ để chạy lại an toàn");
  lines.push("DELETE FROM public.prompt_categories WHERE prompt_id IN (SELECT id FROM public.prompts WHERE title LIKE 'YT.%');");
  lines.push("DELETE FROM public.prompts WHERE title LIKE 'YT.%';");
  lines.push("DELETE FROM public.prompts WHERE title = 'Giải thích kết quả xét nghiệm máu dễ hiểu cho người cao tuổi';");
  lines.push("DELETE FROM public.categories WHERE slug IN ('kham-tu-van', 'bao-cao-thong-ke', 'truyen-thong-gdsk');");
  lines.push("");
  lines.push("-- 2. Danh mục (13 nhóm)");
  lines.push("INSERT INTO public.categories (name, slug, order_index, tab) VALUES");
  lines.push(GROUPS.map((g) => `  (${sqlStr(g.name)}, ${sqlStr(g.slug)}, ${g.order}, '${tabForOrder(g.order)}')`).join(",\n"));
  lines.push("ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, order_index = EXCLUDED.order_index, tab = EXCLUDED.tab;");
  lines.push("");
  lines.push("-- 3. Prompts (128 câu lệnh)");
  lines.push("INSERT INTO public.prompts (title, prompt_content, guide_text, required_docs, recommended_ai, is_published, order_index) VALUES");
  lines.push(prompts.map((p) =>
    `  (${sqlStr(p.title)}, ${sqlStr(p.prompt_content)}, ${sqlStr(p.guide_text)}, ${sqlStr(p.required_docs)}, 'ChatGPT, Gemini', true, ${p.num})`
  ).join(",\n") + ";");
  lines.push("");
  lines.push("-- 4. Liên kết prompt ↔ danh mục");
  lines.push("CREATE TEMP TABLE seed_map (ord INT PRIMARY KEY, slug TEXT);");
  lines.push("INSERT INTO seed_map (ord, slug) VALUES");
  lines.push(prompts.map((p) => `  (${p.num}, ${sqlStr(byGroup.get(p.groupNo).slug)})`).join(",\n") + ";");
  lines.push("INSERT INTO public.prompt_categories (prompt_id, category_id)");
  lines.push("SELECT pr.id, c.id");
  lines.push("FROM public.prompts pr");
  lines.push("JOIN seed_map m ON m.ord = pr.order_index");
  lines.push("JOIN public.categories c ON c.slug = m.slug");
  lines.push("WHERE pr.title LIKE 'YT.%'");
  lines.push("ON CONFLICT DO NOTHING;");
  lines.push("DROP TABLE seed_map;");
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
    console.log("Hãy chạy file supabase/seed.sql trong Supabase SQL Editor,");
    console.log('hoặc thêm SUPABASE_SERVICE_ROLE_KEY vào .env.local rồi chạy lại "npm run seed".');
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
  // Dọn dữ liệu cũ (prompt seed trước + prompt mẫu + 3 danh mục mẫu trong schema.sql).
  await api("prompts?title=like.YT.*", { method: "DELETE" });
  await api("prompts?title=eq.Giải thích kết quả xét nghiệm máu dễ hiểu cho người cao tuổi", { method: "DELETE" });
  await api("categories?slug=in.(kham-tu-van,bao-cao-thong-ke,truyen-thong-gdsk)", { method: "DELETE" });
  // Danh mục (upsert theo slug).
  await api("categories?on_conflict=slug", {
    method: "POST",
    body: JSON.stringify(GROUPS.map((g) => ({ name: g.name, slug: g.slug, order_index: g.order, tab: tabForOrder(g.order) }))),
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
      order_index: p.num,
    }))),
  });
  // Liên kết.
  const byGroup = new Map(GROUPS.map((g) => [g.order, g.slug]));
  const byNum = new Map(prompts.map((p) => [p.num, p.groupNo]));
  await api("prompt_categories", {
    method: "POST",
    body: JSON.stringify(rows.map((r) => ({
      prompt_id: r.id,
      category_id: catBySlug.get(byGroup.get(byNum.get(r.order_index))),
    }))),
  });
  console.log(`Đã seed ${cats.length} danh mục + ${rows.length} prompt.`);
  return true;
}

async function main() {
  const prompts = parsePromptFile();
  console.log(`\nBóc tách xong: ${prompts.length} prompt, nhóm ${Math.min(...prompts.map((p) => p.groupNo))}–${Math.max(...prompts.map((p) => p.groupNo))}.`);
  const withDocs = prompts.filter((p) => p.required_docs).length;
  console.log(`Prompt có khối "Tài liệu cần chuẩn bị": ${withDocs}.`);

  const warn = prompts.filter((p) => /[\\]/.test(p.title + p.prompt_content + p.guide_text));
  if (warn.length > 0) console.log(`Cảnh báo: ${warn.length} prompt chứa ký tự backslash.`);

  const sql = buildSeedSql(prompts);
  const sqlPath = join(ROOT, "supabase", "seed.sql");
  writeFileSync(sqlPath, sql, "utf8");
  console.log(`Đã ghi ${(sql.length / 1024).toFixed(0)} KB vào supabase/seed.sql.`);

  if (!SQL_ONLY) {
    await seedDirect(prompts, loadEnv());
  }
}

main().catch((e) => {
  console.error("LỖI:", e.message);
  process.exit(1);
});
