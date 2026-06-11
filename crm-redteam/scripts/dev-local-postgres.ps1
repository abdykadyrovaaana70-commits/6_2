$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$node = "C:\Program Files\nodejs\node.exe"
$pnpm = "C:\Users\ComTECH\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs"
$pgCtl = Join-Path $root ".runtime\pgsql\bin\pg_ctl.exe"
$pgData = Join-Path $root ".runtime\pgdata"
$pgLog = Join-Path $root ".runtime\postgres.log"

$env:Path = "C:\Users\ComTECH\AppData\Roaming\npm;C:\Program Files\nodejs;" + $env:Path
$env:DATABASE_URL = "postgresql://crm@localhost:5432/redteam_crm?schema=public"

& $pgCtl -D $pgData -l $pgLog start 2>$null
& $node $pnpm db:generate
& $node $pnpm db:migrate
& $node $pnpm db:seed
& $node $pnpm dev
