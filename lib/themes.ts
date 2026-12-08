import type { LucideIcon } from "lucide-react";
import {
  Baby,
  BookOpen,
  Brain,
  Building2,
  ClipboardList,
  FolderOpen,
  HeartPulse,
  Landmark,
  Microscope,
  ScrollText,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { CategoryWithCount } from "@/lib/types";

/**
 * Cấu hình trình bày: 3 tab + 9 chủ đề gom các danh mục trong DB.
 *
 * KHÔNG cần sửa DB:
 * - Tab chia theo ranh giới order_index có sẵn: <= TAB_BOUNDARY là việc trạm,
 *   >= UBND_MIN_ORDER là tham mưu UBND xã, còn lại là tra cứu chuyên môn.
 * - Chủ đề là danh sách slug tĩnh. Danh mục mới do admin thêm (chưa có trong
 *   danh sách) tự rơi vào nhóm "Chủ đề khác" của đúng tab theo order_index.
 */

export type TabId = "tram" | "chuyen-mon" | "ubnd-xa";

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
    description: "Tầm soát, dự phòng, bệnh lý theo hướng dẫn thực hành",
    icon: Microscope,
  },
  {
    id: "ubnd-xa",
    name: "Tham mưu UBND xã",
    description: "Trợ giúp xã hội, BHYT, ATTP, y tế dự phòng, văn bản",
    icon: Landmark,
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
  // ---- Tab tra cứu chuyên môn (order 14+) ----
  {
    id: "tam-soat",
    tab: "chuyen-mon",
    name: "Tầm soát & sàng lọc",
    icon: Search,
    slugs: [
      "sang-loc-nguoi-lon",
      "tam-soat-tim-mach-noi-tiet",
      "tam-soat-ung-thu-tieu-hoa-da-lieu",
      "tam-soat-sinh-duc-quan-the-dac-biet",
    ],
  },
  {
    id: "du-phong",
    tab: "chuyen-mon",
    name: "Dự phòng & vaccine",
    icon: ShieldCheck,
    slugs: [
      "du-phong-vaccine",
      "du-phong-tim-mach-dot-quy-huyet-khoi",
      "du-phong-nhiem-trung-san-lao-khoa",
    ],
  },
  {
    id: "benh-noi-khoa",
    tab: "chuyen-mon",
    name: "Bệnh nội khoa & nhiễm trùng",
    icon: Stethoscope,
    slugs: [
      "quan-ly-benh-nguoi-lon",
      "truyen-nhiem-hiv-lao",
      "dieu-tri-tha-tim-mach-noi-khoa",
      "quan-ly-dai-thao-duong-noi-tiet",
      "quan-ly-ho-hap-tai-mui-hong",
      "quan-ly-tieu-hoa-gan-mat-viem-gan",
      "quan-ly-co-xuong-khop-da-lieu-dau",
      "nhiem-khuan-ngoai-tru-sti",
    ],
  },
  {
    id: "tam-than",
    tab: "chuyen-mon",
    name: "Tâm thần & hành vi",
    icon: Brain,
    slugs: ["tam-than-nghien-chat", "tam-than-hanh-vi-lao-khoa-chuyen-sau"],
  },
  {
    id: "me-tre-cao-tuoi",
    tab: "chuyen-mon",
    name: "Mẹ, trẻ em & người cao tuổi",
    icon: Baby,
    slugs: [
      "me-tre-so-sinh",
      "nguoi-cao-tuoi",
      "suc-khoe-phu-nu-khhgd-sau-ung-thu",
      "tien-thu-thai-quan-ly-tien-san",
      "benh-noi-khoa-bien-chung-thai-ky",
      "chuyen-da-cap-cuu-san-hau-san",
    ],
  },
  // ---- Tab tham mưu UBND xã (order 37+) ----
  {
    id: "tham-muu-chinh-sach",
    tab: "ubnd-xa",
    name: "Tham mưu chính sách & quản lý nhà nước",
    icon: ScrollText,
    slugs: [
      "tro-giup-xa-hoi-huu-tri",
      "khuyet-tat-nct-tre-em",
      "phong-chong-te-nan-xa-hoi",
      "attp-duoc-thiet-bi-y-te",
      "bao-hiem-y-te",
      "y-te-du-phong-chong-dich-tram-y-te",
      "tiep-nhan-trien-khai-van-ban",
    ],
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
export function themeOf(slug: string, orderIndex: number): Theme {
  return themeBySlug.get(slug) ?? fallbackTheme(tabOf(orderIndex));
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
    const theme = themeOf(c.slug, c.order_index);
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
export function tabOfCategory(slug: string, orderIndex: number): TabId {
  return themeOf(slug, orderIndex).tab;
}
