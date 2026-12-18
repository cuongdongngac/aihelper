<# Cai dat MCP server cho Antigravity (Windows).
 #
 # User KHONG can biet PowerShell: chi dan 1 lenh vao cmd (Command Prompt),
 # lenh do se tu tai script nay ve may roi chay. Cau lenh co san token
 # duoc web /mcp sinh rieng cho tung nguoi.
 #
 # Vi du (do web sinh, xem ham buildWindowsCommand trong lib/mcp.ts):
 #   powershell -NoProfile -ExecutionPolicy Bypass -Command "iwr -useb 'https://.../scripts/setup-antigravity.ps1' -OutFile $env:TEMP\ag-mcp.ps1; if ($?) { & $env:TEMP\ag-mcp.ps1 -ServerKey 'dify-rag' -ServerUrl 'https://...' -Token '...' }"
 #
 # Bo -Token de nhap token bang tay luc chay (may dung chung).
 # Bien moi truong AG_MCP_CONFIG (neu co) se ghi de duong dan file config,
 # chi dung khi kiem thu.
 #
 # GHI CHU: thong bao trong script nay co y viet tieng Viet KHONG dau,
 # vi cua so cmd mac dinh khong hien thi duoc dau tieng Viet.
 # Tuong thich Windows PowerShell 5.1 (co san tren moi may Windows).
 #>
param(
  [string]$ServerKey = "dify-rag",
  [string]$ServerUrl = "https://mcp.learning.io.vn/mcp",
  [string]$Token = ""
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($Token)) {
  $Token = Read-Host "Nhap Bearer token cua ban (lay tren web aihelper, trang MCP cua toi)"
}
if ([string]::IsNullOrWhiteSpace($Token)) {
  Write-Host "[LOI] Chua co token nen dung lai, khong thay doi gi."
  exit 1
}
$Token = $Token.Trim()

$configDir = Join-Path $env:USERPROFILE ".gemini\config"
$configPath = Join-Path $configDir "mcp_config.json"
if (-not [string]::IsNullOrWhiteSpace($env:AG_MCP_CONFIG)) {
  $configPath = $env:AG_MCP_CONFIG
  $configDir = Split-Path $configPath -Parent
}
Write-Host "File cau hinh: $configPath"

if (-not (Test-Path $configDir)) {
  New-Item -ItemType Directory -Path $configDir -Force | Out-Null
}

if (Test-Path $configPath) {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $backup = "$configPath.bak-$stamp"
  Copy-Item $configPath $backup -Force
  Write-Host "[OK] Da sao luu cau hinh cu tai:"
  Write-Host "     $backup"
  try {
    $raw = Get-Content -Raw -Path $configPath -Encoding UTF8
    if ([string]::IsNullOrWhiteSpace($raw)) {
      $config = [pscustomobject]@{}
    } else {
      $config = $raw | ConvertFrom-Json
    }
  } catch {
    Write-Host "[LOI] File cau hinh hien tai KHONG dung dinh dang JSON."
    Write-Host "      De an toan, script dung lai va KHONG ghi de."
    Write-Host "      Hay nho quan tri vien ho tro (ban sao luu van giu nguyen)."
    exit 1
  }
} else {
  $config = [pscustomobject]@{}
  Write-Host "[OK] Chua co file cau hinh, se tao moi."
}

if ($null -eq $config.mcpServers) {
  $config | Add-Member -NotePropertyName "mcpServers" -NotePropertyValue ([pscustomobject]@{}) -Force
}

$entry = [pscustomobject]@{
  serverUrl = $ServerUrl
  headers   = [pscustomobject]@{ Authorization = "Bearer $Token" }
}
# -Force de cai lai (cap nhat token) van dung; cac server khac giu nguyen.
$config.mcpServers | Add-Member -NotePropertyName $ServerKey -NotePropertyValue $entry -Force

$names = @($config.mcpServers.PSObject.Properties.Name)
$config | ConvertTo-Json -Depth 10 | Set-Content -Path $configPath -Encoding UTF8

# Doc lai de xac nhan da ghi dung.
$check = (Get-Content -Raw -Path $configPath -Encoding UTF8) | ConvertFrom-Json
$prop = $check.mcpServers.PSObject.Properties[$ServerKey]
if ($null -eq $prop -or $prop.Value.serverUrl -ne $ServerUrl) {
  Write-Host "[LOI] Ghi file xong nhung kiem tra lai khong thay dung."
  Write-Host "      Hay nho quan tri vien ho tro."
  exit 1
}

Write-Host ""
Write-Host "[OK] Cai dat xong server '$ServerKey'."
Write-Host "     Cac server hien co trong file: $($names -join ', ')"
Write-Host ""
Write-Host "BUOC TIEP THEO (bat buoc): tat HAN Antigravity (dong het cac"
Write-Host "cua so) roi mo lai, cau hinh moi co tac dung."
