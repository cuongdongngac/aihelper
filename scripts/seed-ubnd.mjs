/**
 * Boc tach prompt-ubnd-xa.md (7 nhom file 1-7, 18 prompt UB.1-UB.18)
 * va seed vao Supabase.
 *
 * Cach dung:
 *   node scripts/seed-ubnd.mjs            -> tao supabase/seed-ubnd.sql + seed truc tiep neu co secret key
 *   node scripts/seed-ubnd.mjs --sql-only -> chi tao supabase/seed-ubnd.sql
 *
 * Seed truc tiep can secret key (vuot RLS) dat trong .env.local:
 *   SUPABASE_SECRET_KEY="sb_secret_..."
 * Neu khong co key, hay chay file supabase/seed-ubnd.sql trong Supabase SQL Editor.
 *
 * Quy uoc danh so (tranh dung do voi du lieu cu):
 * - DB hien co: 13 nhom YT (order 1-13) + 7 nhom GL (order 14-20)
 *   + 16 nhom clinical (order 21-36); 128 prompt YT (order 1-128)
 *   + 60 prompt GL (order 129-188) + 72 prompt clinical (order 189-260).
 * - File nay: 7 nhom DB moi co order_index 37-43, 18 prompt UB.1-UB.18
 *   co order_index = num + 260 (261-278).
 * - Chay lai an toan: chi xoa prompt co title LIKE 'UB.%' trong order 261-278.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SQL_ONLY = process.argv.includes("--sql-only");

// fileNo: so nhom trong file md (1-7). order: order_index trong DB (37-43).
// tab: gán rõ khi nhóm không theo luật order (nhóm 1 + 7 sang tab doi-chieu).
const GROUPS = [
  { fileNo: 1, order: 37, name: "Trợ giúp xã hội, hưu trí xã hội và mai táng phí", slug: "tro-giup-xa-hoi-huu-tri", tab: "doi-chieu" },
  { fileNo: 2, order: 38, name: "Người khuyết tật, người cao tuổi và trẻ em", slug: "khuyet-tat-nct-tre-em" },
  { fileNo: 3, order: 39, name: "Phòng chống tệ nạn xã hội", slug: "phong-chong-te-nan-xa-hoi" },
  { fileNo: 4, order: 40, name: "An toàn thực phẩm, dược và thiết bị y tế", slug: "attp-duoc-thiet-bi-y-te" },
  { fileNo: 5, order: 41, name: "Bảo hiểm y tế", slug: "bao-hiem-y-te" },
  { fileNo: 6, order: 42, name: "Y tế dự phòng, phòng chống dịch và quản lý Trạm Y tế", slug: "y-te-du-phong-chong-dich-tram-y-te" },
  { fileNo: 7, order: 43, name: "Tiếp nhận, triển khai và góp ý văn bản cấp trên", slug: "tiep-nhan-trien-khai-van-ban", tab: "doi-chieu" },
];

const ORDER_OFFSET = 260; // UB.1 -> 261, UB.18 -> 278
const ORDER_MIN = 1 + ORDER_OFFSET; // 261
const ORDER_MAX = 18 + ORDER_OFFSET; // 278
const NUM_MIN = 1;
const NUM_MAX = 18;
const PREFIX = "UB";

// Tu khoa trong [ngoac] cho thay can dinh kem/dan tai lieu vao AI.
const ATTACH_KEYWORDS = [
  "dán", "bảng", "ảnh", "văn bản", "ghi chép", "số liệu",
  "danh sách", "tài liệu", "file", "phiếu", "hình",
];

const norm = (s) =>
  (s ?? "").replace(/\s+/g, " ").trim();

// Tab lớn theo order (gương luật tabOf trong lib/themes.ts).
const tabForOrder = (order) =>
  order <= 13 ? "tram" : order >= 37 ? "ubnd-xa" : "chuyen-mon";
// Tab của nhóm: ưu tiên gán rõ, thiếu thì suy theo order.
const tabForGroup = (g) => g.tab ?? tabForOrder(g.order);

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
  const mdPath = join(ROOT, "prompt-ubnd-xa.md");
  if (!existsSync(mdPath)) throw new Error("Không tìm thấy prompt-ubnd-xa.md trong thư mục dự án.");
  const text = readFileSync(mdPath, "utf8");

  // Cat file theo "#### NHÓM <n>. <ten>".
  const headerRe = /^#### NHÓM (\d+)\.\s*(.+)$/gm;
  const headers = [...text.matchAll(headerRe)];
  if (headers.length !== 7) {
    throw new Error(`Cần đúng 7 nhóm, nhưng tìm thấy ${headers.length}.`);
  }

  const prompts = [];
  headers.forEach((h, gi) => {
    const groupNo = Number(h[1]);
    const rawName = norm(h[2]);
    const start = (h.index ?? 0) + h[0].length;
    const end = gi + 1 < headers.length ? (headers[gi + 1].index ?? text.length) : text.length;
    const section = text.slice(start, end);

    // Moi prompt bat dau bang "**UB.<n>. <tieu de>**".
    const re = /\*\*UB\.(\d+)\.\s*([\s\S]+?)\*\*/g;
    const matches = [...section.matchAll(re)];
    console.log(`Nhóm file ${groupNo} (DB order ${groupNo + 36}): ${rawName} — ${matches.length} prompt`);
    matches.forEach((m, mi) => {
      const num = Number(m[1]);
      const title = unescape(m[2]);
      const blockStart = (m.index ?? 0) + m[0].length;
      const blockEnd = mi + 1 < matches.length ? (matches[mi + 1].index ?? section.length) : section.length;
      const block = norm(section.slice(blockStart, blockEnd));

      const dk = block.indexOf("*Dùng khi:");
      if (dk === -1) throw new Error(`Thiếu "Dùng khi" ở UB.${num}.`);
      const content = unescape(norm(block.slice(0, dk)).replace(/^"|"$/g, ""));
      const usageRaw = block.slice(dk + "*Dùng khi:".length);
      const usageEnd = usageRaw.indexOf("*");
      const usage = unescape(usageEnd === -1 ? usageRaw : usageRaw.slice(0, usageEnd));
      if (!content || !usage) throw new Error(`Nội dung rỗng ở UB.${num}.`);

      // Cong cu AI khuyen dung riêng cho tung prompt (mac dinh ChatGPT, Gemini).
      let recommendedAi = "ChatGPT, Gemini";
      const rest = usageEnd === -1 ? "" : usageRaw.slice(usageEnd);
      const ck = rest.indexOf("*Công cụ:");
      if (ck !== -1) {
        const toolsRaw = rest.slice(ck + "*Công cụ:".length);
        const toolsEnd = toolsRaw.indexOf("*");
        const tools = unescape(toolsEnd === -1 ? toolsRaw : toolsRaw.slice(0, toolsEnd)).replace(/\.+$/, "");
        if (tools) recommendedAi = tools;
      }

      prompts.push({
        num,
        groupNo,
        title: `UB.${num}. ${title}`,
        prompt_content: content,
        guide_text: `Dùng khi: ${usage}`,
        required_docs: extractRequiredDocs(content),
        recommended_ai: recommendedAi,
      });
    });
  });

  // Kiem tra du 18 prompt, so thu tu lien tuc 1..18.
  const nums = prompts.map((p) => p.num).sort((a, b) => a - b);
  if (nums.length !== 18 || nums.some((n, i) => n !== NUM_MIN + i)) {
    throw new Error(`Cần đủ UB.1–UB.18 (18 prompt), thực tế bóc được ${nums.length} prompt.`);
  }
  // Kiem tra nhom file 1..7 lien tuc.
  const fileNos = [...new Set(prompts.map((p) => p.groupNo))].sort((a, b) => a - b);
  if (fileNos.length !== 7 || fileNos.some((n, i) => n !== 1 + i)) {
    throw new Error(`Nhóm file phải là 1–7 liên tục, thực tế: ${fileNos.join(",")}.`);
  }
  return prompts.sort((a, b) => a.num - b.num);
}

const sqlStr = (v) =>
  v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;

function buildSeedSql(prompts) {
  const byFileNo = new Map(GROUPS.map((g) => [g.fileNo, g]));
  const lines = [];
  lines.push("-- ============================================================");
  lines.push("-- Seed 7 nhóm + 18 prompt UBND xã (UB.1–UB.18) — TỰ ĐỘNG SINH RA");
  lines.push("-- Nguồn: prompt-ubnd-xa.md (chắt lọc từ task.txt) | Sinh bởi: node scripts/seed-ubnd.mjs");
  lines.push("-- Chạy trong Supabase Dashboard → SQL Editor. An toàn chạy lại.");
  lines.push("-- Nhóm file 1–7 → danh mục DB order 37–43; prompt order_index 261–278.");
  lines.push("-- Không đụng tới 13 nhóm YT (1–13), 7 nhóm GL (14–20), 16 nhóm clinical (21–36),");
  lines.push("-- 128 prompt YT.1–YT.128 (order 1–128), 60 prompt GL (order 129–188),");
  lines.push("-- 72 prompt clinical YT.129–YT.200 (order 189–260).");
  lines.push("-- ============================================================");
  lines.push("");
  lines.push("-- 1. Dọn dữ liệu seed UBND xã cũ để chạy lại an toàn");
  lines.push(`DELETE FROM public.prompt_categories WHERE prompt_id IN (SELECT id FROM public.prompts WHERE title LIKE '${PREFIX}.%' AND order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX});`);
  lines.push(`DELETE FROM public.prompts WHERE title LIKE '${PREFIX}.%' AND order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX};`);
  lines.push("");
  lines.push("-- 2. Danh mục (7 nhóm mới, order 37-43)");
  lines.push("INSERT INTO public.categories (name, slug, order_index, tab) VALUES");
  lines.push(GROUPS.map((g) => `  (${sqlStr(g.name)}, ${sqlStr(g.slug)}, ${g.order}, '${tabForGroup(g)}')`).join(",\n"));
  lines.push("ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, order_index = EXCLUDED.order_index, tab = EXCLUDED.tab;");
  lines.push("");
  lines.push("-- 3. Prompts (18 câu lệnh, order_index 261-278)");
  lines.push("INSERT INTO public.prompts (title, prompt_content, guide_text, required_docs, recommended_ai, is_published, order_index) VALUES");
  lines.push(prompts.map((p) =>
    `  (${sqlStr(p.title)}, ${sqlStr(p.prompt_content)}, ${sqlStr(p.guide_text)}, ${sqlStr(p.required_docs)}, ${sqlStr(p.recommended_ai)}, true, ${p.num + ORDER_OFFSET})`
  ).join(",\n") + ";");
  lines.push("");
  lines.push("-- 4. Liên kết prompt ↔ danh mục");
  lines.push("CREATE TEMP TABLE seed_map_ubnd (ord INT PRIMARY KEY, slug TEXT);");
  lines.push("INSERT INTO seed_map_ubnd (ord, slug) VALUES");
  lines.push(prompts.map((p) => `  (${p.num + ORDER_OFFSET}, ${sqlStr(byFileNo.get(p.groupNo).slug)})`).join(",\n") + ";");
  lines.push("INSERT INTO public.prompt_categories (prompt_id, category_id)");
  lines.push("SELECT pr.id, c.id");
  lines.push("FROM public.prompts pr");
  lines.push("JOIN seed_map_ubnd m ON m.ord = pr.order_index");
  lines.push("JOIN public.categories c ON c.slug = m.slug");
  lines.push(`WHERE pr.title LIKE '${PREFIX}.%' AND pr.order_index BETWEEN ${ORDER_MIN} AND ${ORDER_MAX}`);
  lines.push("ON CONFLICT DO NOTHING;");
  lines.push("DROP TABLE seed_map_ubnd;");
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
    console.log("Hãy chạy file supabase/seed-ubnd.sql trong Supabase SQL Editor,");
    console.log('hoặc thêm SUPABASE_SECRET_KEY vào .env.local rồi chạy lại "npm run seed:ubnd".');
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
  // Don du lieu UB cu (order 261-278). Khong dung toi YT / GL / clinical.
  // prompt_categories co ON DELETE CASCADE theo prompt_id nen xoa prompt la du.
  const stale = await api(`prompts?select=id&and=(order_index.gte.${ORDER_MIN},order_index.lte.${ORDER_MAX})`);
  if (stale.length > 0) {
    const ids = stale.map((r) => r.id).join(",");
    await api(`prompts?id=in.(${ids})`, { method: "DELETE" });
    console.log(`Đã dọn ${stale.length} prompt UBND xã cũ (order ${ORDER_MIN}-${ORDER_MAX}).`);
  }
  // Danh muc (upsert theo slug).
  await api("categories?on_conflict=slug", {
    method: "POST",
    body: JSON.stringify(GROUPS.map((g) => ({ name: g.name, slug: g.slug, order_index: g.order, tab: tabForGroup(g) }))),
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
      recommended_ai: p.recommended_ai,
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
  console.log(`Đã seed trực tiếp: ${GROUPS.length} danh mục + ${rows.length} prompt UBND xã.`);
  // Kiem chung nhanh.
  const ubCount = await api("prompts?title=like.UB.*&select=id");
  const catCount = await api("categories?select=id");
  console.log(`Kiểm chứng trong DB: ${catCount.length} danh mục, ${ubCount.length} prompt UB.`);
  return true;
}

async function main() {
  const prompts = parsePromptFile();
  console.log(`\nBóc tách xong: ${prompts.length} prompt UB.${Math.min(...prompts.map((p) => p.num))}–UB.${Math.max(...prompts.map((p) => p.num))}.`);
  const withDocs = prompts.filter((p) => p.required_docs).length;
  console.log(`Prompt có khối "Tài liệu cần chuẩn bị": ${withDocs}.`);

  const warn = prompts.filter((p) => /[\\]/.test(p.title + p.prompt_content + p.guide_text));
  if (warn.length > 0) console.log(`Cảnh báo: ${warn.length} prompt chứa ký tự backslash.`);

  const sql = buildSeedSql(prompts);
  const sqlPath = join(ROOT, "supabase", "seed-ubnd.sql");
  writeFileSync(sqlPath, sql, "utf8");
  console.log(`Đã ghi ${(sql.length / 1024).toFixed(0)} KB vào supabase/seed-ubnd.sql.`);

  if (!SQL_ONLY) {
    await seedDirect(prompts, loadEnv());
  }
}

main().catch((e) => {
  console.error("LỖI:", e.message);
  process.exit(1);
});
