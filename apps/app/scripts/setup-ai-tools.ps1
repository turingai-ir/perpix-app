# Links Claude Code skills to the shared skills folder (.agents/skills).
# Run once per clone:  powershell -ExecutionPolicy Bypass -File apps/app/scripts/setup-ai-tools.ps1
# The graphify hooks in .claude/settings.json are no-ops when the graphify CLI is
# not installed, so graphify is optional; install it only if you want graph queries.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$source = Join-Path $root '.agents\skills'
$claudeDir = Join-Path $root '.claude'
$link = Join-Path $claudeDir 'skills'

if (-not (Test-Path $source)) { throw "Missing $source" }
if (-not (Test-Path $claudeDir)) { New-Item -ItemType Directory -Path $claudeDir | Out-Null }

if (Test-Path $link) {
  $item = Get-Item $link -Force
  if (-not $item.LinkType) { throw '.claude/skills exists and is a real folder. Move its contents to .agents/skills, then delete it and re-run.' }
  Write-Host '.claude/skills already linked.'
} else {
  # Junctions need no admin rights on Windows.
  New-Item -ItemType Junction -Path $link -Target $source | Out-Null
  Write-Host '.claude/skills -> .agents/skills linked.'
}

# TokenEconomizer: a user-level plugin that runs from a local clone.
$te = Join-Path $HOME '.tokeneconomizer\source'
# An existing checkout is left at its version.
if (-not (Test-Path (Join-Path $te '.git'))) {
  git clone https://github.com/microsoft/TokenEconomizer.git $te
  git -C $te checkout --quiet 7cdeb264383e9600445b1d86a6d5a4304a540ead
}
if ((Get-Command claude -ErrorAction SilentlyContinue) -and -not ((claude plugin list) -match 'tokeneconomizer')) {
  claude plugin marketplace add $te
  claude plugin install tokeneconomizer@tokeneconomizer
}
if ((Get-Command codex -ErrorAction SilentlyContinue) -and -not ((codex plugin list) -match 'tokeneconomizer')) {
  codex plugin marketplace add $te
  codex plugin add tokeneconomizer@tokeneconomizer
  Write-Host 'Start codex and accept the TokenEconomizer hooks once.'
}

# TokenEconomizer must not prune the Headroom MCP tools.
& (Join-Path $te 'plugin\scripts\te.cmd') config --cwd $root set 'toolprune_protect=mcp__headroom__*'
