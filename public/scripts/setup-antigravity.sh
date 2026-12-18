#!/usr/bin/env bash
# Cài đặt MCP server cho Antigravity (Mac/Linux).
#
# User chỉ dán 1 lệnh vào Terminal, lệnh đó sẽ tự tải script này về
# rồi chạy. Câu lệnh có sẵn token được web /mcp sinh riêng cho từng người.
#
# Ví dụ (do web sinh):
#   curl -fsSL 'https://.../scripts/setup-antigravity.sh' -o /tmp/ag-mcp.sh && bash /tmp/ag-mcp.sh --server 'dify-rag' --url 'https://...' --token '...'
#
# Bỏ --token để nhập token bằng tay lúc chạy (máy dùng chung).
# Biến môi trường AG_MCP_CONFIG (nếu có) sẽ ghi đè đường dẫn file config,
# chỉ dùng khi kiểm thử. Cần python3 (có sẵn trên Mac).
set -u

SERVER_KEY="dify-rag"
SERVER_URL="https://mcp.learning.io.vn/mcp"
TOKEN=""

while [ $# -gt 0 ]; do
  case "$1" in
    --server) SERVER_KEY="${2:?thiếu giá trị}"; shift 2 ;;
    --url) SERVER_URL="${2:?thiếu giá trị}"; shift 2 ;;
    --token) TOKEN="${2:?thiếu giá trị}"; shift 2 ;;
    *) echo "[LỖI] Tham số lạ: $1"; exit 1 ;;
  esac
done

if [ -z "$TOKEN" ]; then
  printf 'Nhập Bearer token của bạn (lấy trên web aihelper, trang MCP của tôi): '
  read -r -s TOKEN
  echo
fi
if [ -z "$TOKEN" ]; then
  echo "[LỖI] Chưa có token nên dừng lại, không thay đổi gì."
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "[LỖI] Máy chưa có python3. Hãy cài python3 rồi chạy lại."
  exit 1
fi

CONFIG_DIR="$HOME/.gemini/config"
CONFIG_PATH="$CONFIG_DIR/mcp_config.json"
if [ -n "${AG_MCP_CONFIG:-}" ]; then
  CONFIG_PATH="$AG_MCP_CONFIG"
  CONFIG_DIR="$(dirname "$CONFIG_PATH")"
fi
echo "File cấu hình: $CONFIG_PATH"
mkdir -p "$CONFIG_DIR"

if [ -f "$CONFIG_PATH" ]; then
  BACKUP="$CONFIG_PATH.bak-$(date +%Y%m%d-%H%M%S)"
  cp "$CONFIG_PATH" "$BACKUP"
  echo "[OK] Đã sao lưu cấu hình cũ tại:"
  echo "     $BACKUP"
else
  echo "[OK] Chưa có file cấu hình, sẽ tạo mới."
fi

MERGE_RESULT="$(python3 - "$CONFIG_PATH" "$SERVER_KEY" "$SERVER_URL" "$TOKEN" <<'EOF'
import json, sys

path, key, url, token = sys.argv[1:5]
try:
    with open(path, encoding="utf-8") as f:
        content = f.read()
    config = json.loads(content) if content.strip() else {}
except FileNotFoundError:
    config = {}
except json.JSONDecodeError as e:
    print(f"JSON_ERROR: {e}")
    sys.exit(2)
if not isinstance(config, dict):
    print("JSON_ERROR: cấu trúc gốc phải là object {}")
    sys.exit(2)
servers = config.get("mcpServers")
if not isinstance(servers, dict):
    servers = {}
    config["mcpServers"] = servers
# Ghi đè đúng khóa của mình (cài lại để cập nhật token vẫn đúng),
# các server khác giữ nguyên.
servers[key] = {
    "serverUrl": url,
    "headers": {"Authorization": f"Bearer {token}"},
}
with open(path, "w", encoding="utf-8") as f:
    json.dump(config, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("MERGED " + ",".join(sorted(servers.keys())))
EOF
)"
STATUS=$?

if [ $STATUS -eq 2 ]; then
  echo "[LỖI] File cấu hình hiện tại KHÔNG đúng định dạng JSON."
  echo "      Để an toàn, script dừng lại và KHÔNG ghi đè."
  echo "      Hãy nhờ quản trị viên hỗ trợ (bản sao lưu vẫn giữ nguyên)."
  exit 1
fi
if [ $STATUS -ne 0 ]; then
  echo "[LỖI] Gộp cấu hình thất bại. Hãy nhờ quản trị viên hỗ trợ."
  exit 1
fi

# Đọc lại để xác nhận đã ghi đúng.
VERIFY="$(python3 - "$CONFIG_PATH" "$SERVER_KEY" "$SERVER_URL" <<'EOF'
import json, sys

path, key, url = sys.argv[1:4]
try:
    with open(path, encoding="utf-8") as f:
        config = json.load(f)
    entry = config.get("mcpServers", {}).get(key, {})
    print("OK" if entry.get("serverUrl") == url else "MISMATCH")
except Exception:
    print("MISMATCH")
EOF
)"
if [ "$VERIFY" != "OK" ]; then
  echo "[LỖI] Ghi file xong nhưng kiểm tra lại không thấy đúng."
  echo "      Hãy nhờ quản trị viên hỗ trợ."
  exit 1
fi

echo ""
echo "[OK] Cài đặt xong server '$SERVER_KEY'."
echo "     ${MERGE_RESULT#MERGED }"
echo ""
echo "BƯỚC TIẾP THEO (bắt buộc): tắt HẲN Antigravity (đóng hết các"
echo "cửa sổ) rồi mở lại, cấu hình mới có tác dụng."
