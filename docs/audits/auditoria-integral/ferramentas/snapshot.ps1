# Salva o estado da auditoria integral em snapshots\AAAAMMDD-HHMM.md, sem gastar tokens.
# Uso: powershell -File docs\audits\auditoria-integral\ferramentas\snapshot.ps1
$raiz = Split-Path $PSScriptRoot -Parent
$pasta = Join-Path $raiz 'snapshots'
New-Item -ItemType Directory -Force $pasta | Out-Null
$arq = Join-Path $pasta ((Get-Date -Format 'yyyyMMdd-HHmm') + '.md')
$repos = [ordered]@{ 'THOTH' = 'C:\Users\4Selet\www\THOTH'; 'Orthos UI' = 'C:\Users\4Selet\www\orthos-ui'; 'GLYPHOS' = 'C:\Users\4Selet\www\GLYPHOS' }
$o = New-Object System.Collections.Generic.List[string]
$o.Add('# Snapshot da auditoria integral'); $o.Add('')
$o.Add('Gerado em ' + (Get-Date -Format o) + '. Estado das árvores de trabalho, dos servidores e das frentes. O restante do contexto está em PLANO-DE-EXECUCAO.md (painel) e PROGRESSO.md.'); $o.Add('')
foreach ($k in $repos.Keys) {
  $p = $repos[$k]
  $o.Add("## $k"); $o.Add('')
  $o.Add('- HEAD: ' + (git -C $p log -1 --format='%h %s'))
  $o.Add('- Branch: ' + (git -C $p branch --show-current))
  $st = @(git -C $p status --short)
  $o.Add('- Arquivos modificados ou novos: ' + $st.Count)
  $o.Add('- Resumo do diff: ' + (git -C $p diff --stat | Select-Object -Last 1))
  $o.Add(''); $o.Add('```')
  $st | ForEach-Object { $o.Add($_) }
  $o.Add('```'); $o.Add('')
}
$o.Add('## Servidores'); $o.Add('')
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 3000, 3100, 3110, 3200, 8124 } | Sort-Object LocalPort | ForEach-Object { $o.Add('- porta ' + $_.LocalPort + ' (pid ' + $_.OwningProcess + ')') }
$o.Add(''); $o.Add('## Frentes (última gravação)'); $o.Add('')
Get-ChildItem (Join-Path $raiz 'frentes') -File | Sort-Object LastWriteTime | ForEach-Object { $o.Add('- ' + $_.Name + ' | ' + $_.LastWriteTime.ToString('dd/MM HH:mm')) }
$o | Set-Content -Path $arq -Encoding UTF8
Write-Output $arq
