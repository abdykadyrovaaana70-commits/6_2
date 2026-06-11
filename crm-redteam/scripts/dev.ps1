$ErrorActionPreference = "Stop"

$node = "C:\Program Files\nodejs\node.exe"
$pnpm = "C:\Users\ComTECH\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs"

if (-not (Test-Path $node)) {
  throw "Node.js not found at $node"
}
if (-not (Test-Path $pnpm)) {
  throw "pnpm not found. Run: npm install -g pnpm"
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Warning "Docker is not installed. Install Docker Desktop before running PostgreSQL and Redis."
  Write-Host "Project dependencies, Prisma generation, tests and build are already prepared."
  exit 1
}

$env:Path = "C:\Users\ComTECH\AppData\Roaming\npm;C:\Program Files\nodejs;" + $env:Path
docker compose up -d postgres redis
& $node $pnpm db:generate
& $node $pnpm db:migrate
& $node $pnpm db:seed
& $node $pnpm dev
