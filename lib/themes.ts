import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Baby,
  BookOpen,
  Building2,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  FileText,
  FolderOpen,
  HeartPulse,
  Landmark,
  Microscope,
  ScrollText,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { CategoryWithCount } from "@/lib/types";

/**
 * Cấu hình trình bày: 4 tab + 10 chủ đề gom các danh mục trong DB.
 *
 * - Tab của mỗi danh mục đọc từ cột `tab` trong DB (admin gán trong
 *   /admin, thẻ Danh mục). Thiếu hoặc lạ thì suy theo ranh giới
 *   order_index: <= TAB_BOUNDARY là việc trạm, >= UBND_MIN_ORDER là
 *   tham mưu UBND xã, còn lại là tra cứu chuyên môn.
 * - Chủ đề là danh sách slug tĩnh. Danh mục có slug chưa liệt kê (hoặc
 *   admin vừa chuyển sang tab khác) tự rơi vào nhóm "Chủ đề khác" của
 *   đúng tab của nó.
 */

export type TabId = "tram" | "chuyen-mon" | "ubnd-xa" | "doi-chieu";

export type TabInfo = {
  id: TabId;
  name: string;
  description: string;
  icon: LucideIcon;
};

export type Theme = {
  id: string;
  tab: TabId;
  name: string;
  icon: LucideIcon;
  slugs: string[];
};

export const TABS: TabInfo[] = [
  {
    id: "tram",
    name: "Việc trạm hằng ngày",
    description: "Tư vấn, chương trình sức khỏe, khám chữa bệnh, sổ sách",
    icon: Building2,
  },
  {
    id: "chuyen-mon",
    name: "Tra cứu chuyên môn",
    description: "Văn bản Bộ Y tế: TT 43/2025, QĐ 5904, QĐ 2919, QĐ 4128",
    icon: Microscope,
  },
  {
    id: "ubnd-xa",
    name: "Tham mưu UBND xã",
    description: "BHYT, ATTP, y tế dự phòng, chính sách xã hội",
    icon: Landmark,
  },
  {
    id: "doi-chieu",
    name: "Đối chiếu hồ sơ, văn bản",
    description: "Tải hồ sơ, văn bản lên để đối chiếu với quy định",
    icon: FileCheck2,
  },
];

/** order_index <= TAB_BOUNDARY thuộc tab việc trạm. */
export const TAB_BOUNDARY = 13;

/** order_index >= UBND_MIN_ORDER thuộc tab tham mưu UBND xã. */
export const UBND_MIN_ORDER = 37;

export function tabOf(orderIndex: number): TabId {
  if (orderIndex <= TAB_BOUNDARY) return "tram";
  if (orderIndex >= UBND_MIN_ORDER) return "ubnd-xa";
  return "chuyen-mon";
}

type CategoryLike = {
  tab?: string | null;
  slug: string;
  order_index: number;
};

/**
 * Tab của một danh mục: ưu tiên cột `tab` trong DB (admin gán);
 * thiếu hoặc lạ thì suy theo order_index (luật cũ, cũng là luật
 * backfill trong migration và luật của các seed script).
 */
export function resolveCategoryTab(c: CategoryLike): TabId {
  if (
    c.tab === "tram" ||
    c.tab === "chuyen-mon" ||
    c.tab === "ubnd-xa" ||
    c.tab === "doi-chieu"
  ) {
    return c.tab;
  }
  return tabOf(c.order_index);
}

export function tabInfo(id: TabId): TabInfo {
  return TABS.find((t) => t.id === id) ?? TABS[0];
}

export const THEMES: Theme[] = [
  // ---- Tab việc trạm (order 1–13) ----
  {
    id: "tu-van-truyen-thong",
    tab: "tram",
    name: "Tra cứu, tư vấn & truyền thông",
    icon: BookOpen,
    slugs: [
      "tra-cuu-tu-hoc-chuyen-mon",
      "giai-thich-cho-nguoi-dan",
      "truyen-thong-giao-duc-suc-khoe",
    ],
  },
  {
    id: "chuong-trinh-kcb",
    tab: "tram",
    name: "Chương trình & khám chữa bệnh",
    icon: HeartPulse,
    slugs: [
      "tiem-chung-mo-rong",
      "cham-soc-ba-me-tre-em",
      "quan-ly-benh-man-tinh",
      "suc-khoe-tam-than-loi-song",
      "so-cuu-tai-nan-thuong-tich",
      "phong-chong-dich-ve-sinh-moi-truong",
      "kham-chua-benh-bhyt",
      "y-te-truong-hoc",
    ],
  },
  {
    id: "so-sach-hanh-chinh",
    tab: "tram",
    name: "Sổ sách & hành chính trạm",
    icon: ClipboardList,
    slugs: ["so-sach-so-lieu-bao-cao", "hanh-chinh-nhan-su-tram"],
  },
  // ---- Tab tra cứu chuyên môn (order 14–31, văn bản Bộ Y tế) ----
  {
    id: "to-chuc-tyt",
    tab: "chuyen-mon",
    name: "Tổ chức & chức năng Trạm Y tế (TT 43/2025)",
    icon: FileText,
    slugs: [
      "byt-tt43-to-chuc-chuc-nang-tyt",
      "byt-tt43-chuyen-tiep-bhyt-chuyen-mon",
    ],
  },
  {
    id: "tha-dtd",
    tab: "chuyen-mon",
    name: "Tăng huyết áp & Đái tháo đường (QĐ 5904/2019)",
    icon: Activity,
    slugs: [
      "byt-5904-chan-doan-phan-tang-tha",
      "byt-5904-dieu-tri-tu-van-tha",
      "byt-5904-chan-doan-chuyen-tuyen-dtd",
      "byt-5904-dieu-tri-dmmm-dtd",
    ],
  },
  {
    id: "cap-cuu-trieu-chung",
    tab: "chuyen-mon",
    name: "Cấp cứu & triệu chứng thường gặp (QĐ 2919/2014)",
    icon: Stethoscope,
    slugs: [
      "byt-2919-vo-khuan-cap-cuu-ban-dau",
      "byt-2919-hen-cap-trieu-chung-thuong-gap",
    ],
  },
  {
    id: "skss-tuyen-xa",
    tab: "chuyen-mon",
    name: "SKSS tuyến xã (QĐ 2919/2014)",
    icon: Baby,
    slugs: [
      "byt-2919-thai-chuyen-da-sau-sinh",
      "byt-2919-cap-cuu-san-khoa-so-sinh",
      "byt-2919-phu-khoa-khhgd-pha-thai",
    ],
  },
  {
    id: "skss-quoc-gia",
    tab: "chuyen-mon",
    name: "SKSS hướng dẫn quốc gia (QĐ 4128/2016)",
    icon: ShieldCheck,
    slugs: [
      "byt-4128-quy-dinh-chung-lam-me-an-toan",
      "byt-4128-cap-cuu-san-benh-noi-khoa-thai-ky",
      "byt-4128-phu-khoa-sang-loc",
      "byt-4128-cham-soc-benh-ly-so-sinh",
      "byt-4128-ke-hoach-hoa-gia-dinh",
      "byt-4128-nkdss-sti-pha-thai-an-toan",
      "byt-4128-vtn-nam-hoc-tre-em-bao-hanh",
    ],
  },
  // ---- Tab tham mưu UBND xã ----
  {
    id: "tham-muu-chinh-sach",
    tab: "ubnd-xa",
    name: "Tham mưu chính sách & quản lý nhà nước",
    icon: ScrollText,
    slugs: [
      "khuyet-tat-nct-tre-em",
      "phong-chong-te-nan-xa-hoi",
      "attp-duoc-thiet-bi-y-te",
      "bao-hiem-y-te",
      "y-te-du-phong-chong-dich-tram-y-te",
    ],
  },
  // ---- Tab đối chiếu hồ sơ, văn bản ----
  {
    id: "doi-chieu-ho-so-van-ban",
    tab: "doi-chieu",
    name: "Thẩm định hồ sơ & xử lý văn bản đến",
    icon: ClipboardCheck,
    slugs: ["tro-giup-xa-hoi-huu-tri", "tiep-nhan-trien-khai-van-ban"],
  },
];

const themeBySlug = new Map<string, Theme>();
for (const theme of THEMES) {
  for (const slug of theme.slugs) themeBySlug.set(slug, theme);
}

function fallbackTheme(tab: TabId): Theme {
  return {
    id: `khac-${tab}`,
    tab,
    name: "Chủ đề khác",
    icon: FolderOpen,
    slugs: [],
  };
}

/** Chủ đề của một danh mục (luôn có kết quả nhờ nhóm dự phòng). */
export function themeOf(c: CategoryLike): Theme {
  const tab = resolveCategoryTab(c);
  const bySlug = themeBySlug.get(c.slug);
  // Slug chỉ giữ chủ đề cũ khi chủ đề đó cùng tab; admin chuyển tab
  // thì danh mục rơi vào nhóm "Chủ đề khác" của tab mới.
  return bySlug && bySlug.tab === tab ? bySlug : fallbackTheme(tab);
}

export type ThemeGroup = {
  theme: Theme;
  categories: CategoryWithCount[];
  promptCount: number;
};

export type TabGroup = {
  tab: TabInfo;
  themes: ThemeGroup[];
  categoryCount: number;
  promptCount: number;
};

/** Gom danh mục phẳng từ DB thành 3 tab, mỗi tab gồm các nhóm chủ đề. */
export function groupByTheme(categories: CategoryWithCount[]): TabGroup[] {
  const buckets = new Map<string, CategoryWithCount[]>();
  for (const c of categories) {
    const theme = themeOf(c);
    const list = buckets.get(theme.id) ?? [];
    list.push(c);
    buckets.set(theme.id, list);
  }
  const themeGroup = (theme: Theme): ThemeGroup | null => {
    const list = (buckets.get(theme.id) ?? []).sort(
      (a, b) => a.order_index - b.order_index,
    );
    if (list.length === 0) return null;
    return {
      theme,
      categories: list,
      promptCount: list.reduce((sum, c) => sum + c.prompt_count, 0),
    };
  };
  return TABS.map((tab) => {
    const themes: ThemeGroup[] = [];
    for (const theme of THEMES.filter((t) => t.tab === tab.id)) {
      const g = themeGroup(theme);
      if (g) themes.push(g);
    }
    const fallback = themeGroup(fallbackTheme(tab.id));
    if (fallback) themes.push(fallback);
    return {
      tab,
      themes,
      categoryCount: themes.reduce((sum, t) => sum + t.categories.length, 0),
      promptCount: themes.reduce((sum, t) => sum + t.promptCount, 0),
    };
  }).filter((g) => g.categoryCount > 0);
}

/** Tab chứa một danh mục (để mở đúng tab khi từ trang chi tiết quay về). */
export function tabOfCategory(c: CategoryLike): TabId {
  return themeOf(c).tab;
}
