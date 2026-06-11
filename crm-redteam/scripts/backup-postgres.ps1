param(
  [string]$OutputDir = "backups",
  [string]$DatabaseUrl = $env:DATABASE_URL,
  [int]$RetentionDays = 14
)

if (-not $DatabaseUrl) { throw "DATABASE_URL is required" }
if ($env:BACKUP_RETENTION_DAYS) { $RetentionDays = [int]$env:BACKUP_RETENTION_DAYS }
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = Join-Path $OutputDir "redteam-crm-$stamp.dump"
pg_dump $DatabaseUrl -Fc -f $file
Get-ChildItem $OutputDir -Filter "*.dump" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$RetentionDays) } | Remove-Item -Force
Write-Host "Backup created: $file"
