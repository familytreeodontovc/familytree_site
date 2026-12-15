# Gera todas as páginas HTML a partir dos textos em \conteudo.
# Uso: clique direito > Executar com o PowerShell  (ou: powershell -ExecutionPolicy Bypass -File gerar.ps1)
# Versão para o domínio: powershell -ExecutionPolicy Bypass -File gerar.ps1 -Dominio  (gera em publicar-dominio\site, sem mexer na prévia)
param([switch]$Dominio)
$ErrorActionPreference = 'Stop'
$BASE = 'https://familytreeodontologia.com.br/'   # sem www, como o site antigo (o Google já conhece esse endereço)
$PREVIA = $true    # $true = versão de teste no GitHub Pages: fora do Google. Troque para $false ao publicar no domínio.
$RAIZ404 = '/familytree_site/'   # pasta do site no GitHub Pages; ao publicar no domínio, use '/'
$GTM = ''          # ao publicar, preencha com o ID do Google Tag Manager (ex.: GTM-XXXXXXX)
$FONE = '5511975758205'
$OUT = "$PSScriptRoot\site"
# Versão final para o domínio: copia a pasta site para publicar-dominio\site e gera lá, aberta ao Google e com o Tag Manager do site antigo
if ($Dominio) { $PREVIA = $false; $RAIZ404 = '/'; $GTM = 'GTM-WC65FSW'; $DEST = "$PSScriptRoot\publicar-dominio\site"; robocopy $OUT $DEST /MIR /NFL /NDL /NJH /NJS /NP | Out-Null; $OUT = $DEST }
$utf8 = New-Object System.Text.UTF8Encoding($false)
$hoje = Get-Date -Format 'yyyy-MM-dd'
# Versão dos arquivos (muda sempre que o CSS/JS muda, para o celular não usar cópia antiga)
$VCSS = (Get-FileHash "$OUT\assets\css\style.css" -Algorithm MD5).Hash.Substring(0, 8).ToLower()
$VJS = (Get-FileHash "$OUT\assets\js\main.js" -Algorithm MD5).Hash.Substring(0, 8).ToLower()
Add-Type -AssemblyName System.Web

# ---------- leitura dos textos ----------
$P = [ordered]@{}
foreach ($arq in Get-ChildItem "$PSScriptRoot\conteudo\*.txt" | Where-Object Name -ne 'depoimentos.txt' | Sort-Object Name) {
  $txt = [IO.File]::ReadAllText($arq.FullName, [Text.Encoding]::UTF8).Replace("`r", '')
  foreach ($bloco in [regex]::Split($txt, '(?m)^=== ') | Where-Object { $_.Trim() }) {
    $pt = [regex]::Split($bloco, '(?m)^---\s*$', [Text.RegularExpressions.RegexOptions]::Multiline)
    $lin = $pt[0].Trim() -split "`n"
    $o = @{ slug = $lin[0].Trim(); marca = 'odonto' }
    foreach ($l in $lin[1..($lin.Count - 1)]) { $k, $v = $l -split ':', 2; $o[$k.Trim()] = "$v".Trim() }
    $faq = New-Object System.Collections.ArrayList; $corpo = New-Object System.Collections.ArrayList; $q = $null
    foreach ($l in "$($pt[1])" -split "`n") {
      if ($l -match '^\? (.+)') { $q = $Matches[1] }
      elseif ($l -match '^! (.+)') { [void]$faq.Add(@($q, $Matches[1])) }
      else { [void]$corpo.Add($l) }
    }
    $o.corpo = ($corpo -join "`n").Trim(); $o.faq = $faq
    $P[$o.slug] = $o
  }
}

# ---------- avaliações do Google (conteudo\depoimentos.txt) ----------
$AVS = @(); $AVN = @{}; $cores = '#5C3D67', '#44A394', '#E31832', '#81C06B', '#9a7aa6', '#256e62'
$txtAv = [IO.File]::ReadAllText("$PSScriptRoot\conteudo\depoimentos.txt", [Text.Encoding]::UTF8).Replace("`r", '')
foreach ($b in [regex]::Split($txtAv, '\n\s*\n')) {
  $ls = @($b -split "`n" | Where-Object { $_.Trim() -and -not $_.StartsWith('#') })
  if ($ls.Count -lt 2) { continue }
  $nome = $ls[0].Trim(); $txAv = ($ls[1..($ls.Count - 1)] | ForEach-Object { [Web.HttpUtility]::HtmlEncode($_.Trim()) }) -join '<br>'
  $cor = $cores[$AVS.Count % $cores.Count]
  $AVS += "<article class='av'><header><span class='av-ini' style='background:$cor' aria-hidden='true'>$($nome.Substring(0,1).ToUpper())</span><div><b>$([Web.HttpUtility]::HtmlEncode($nome))</b><span class='av-est' role='img' aria-label='5 de 5 estrelas'>★★★★★</span></div><span class='av-g'>Google</span></header><p>$txAv</p><button type='button' class='av-mais' hidden>Ler mais</button></article>"
  $AVN[$nome] = $AVS[-1]
}
# {{avaliacoes:Nome|Tema;Nome|Tema}}: avaliações escolhidas pelo primeiro nome, com uma etiqueta do tema que cada uma destaca
function Avaliacoes($s) {
  ($s -split ';' | ForEach-Object { $a = $_ -split '\|', 2; $n = $a[0].Trim(); if (-not $AVN.Contains($n)) { throw "Avaliação inexistente em depoimentos.txt: $n" }
    $AVN[$n].Replace("<p>", "<span class='av-tema'>$([Web.HttpUtility]::HtmlEncode($a[1].Trim()))</span><p>") }) -join ''
}
if (-not $AVS.Count) { throw 'Nenhum depoimento em conteudo\depoimentos.txt' }

# ---------- utilidades ----------
function Esc($s) { [System.Web.HttpUtility]::HtmlEncode("$s") }
function Lista($s) { "$s" -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ } }
function Url($slug) { if ($slug -eq 'home') { $BASE } else { "$BASE$slug/" } }
function WaUrl($m) { "https://wa.me/$FONE`?text=" + [Uri]::EscapeDataString($m) }
# Rastreio: toda mensagem de WhatsApp começa com "Olá! Vim pelo site da Family Tree" (o main.js troca por "Vi o anúncio" quando a visita veio de anúncio)
# Google Tag Manager no <head> com Modo de Consentimento v2: medição liberada desde o primeiro acesso; só fica bloqueada se a pessoa clicar em "Recusar" no aviso (decisão do usuário em 2026-12-15; o main.js atualiza a escolha)
$GTMHEAD = "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var ck=null;try{ck=localStorage.getItem('ft_ck')}catch(e){}var ok=ck==='n'?'denied':'granted';gtag('consent','default',{ad_storage:ok,ad_user_data:ok,ad_personalization:ok,analytics_storage:ok,functionality_storage:'granted',security_storage:'granted'});dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});(function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=GTM-ID';document.head.appendChild(s)})();</script>"
$WAPRE = 'Olá! Vim pelo site da Family Tree'
function MarcaMsg($m) {
  if ($m -match 'Vim pelo site da Family Tree|Vi o anúncio da Family Tree') { return $m }
  $r = ($m -replace '^\s*Ol[áa]\s*[!,.]?\s*', '').Replace(' na Family Tree', '')
  if (-not $r) { return "$WAPRE." }
  if ($r -cmatch '^Gostaria') { return "$WAPRE e g" + $r.Substring(1) }
  "$WAPRE. $r"
}
function MarcaWa($h) { [regex]::Replace($h, '(wa\.me/\d+\?text=)([^"''&\s<>]+)', { param($k) $k.Groups[1].Value + [Uri]::EscapeDataString((MarcaMsg ([Uri]::UnescapeDataString($k.Groups[2].Value)))) }) }
$IWA = '<svg class="wa" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.060L2 22l5.080-1.330A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.180-1.150l-.3-.18-3.010.79.8-2.940-.19-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.140c-.25-.12-1.460-.72-1.690-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.15.17-.29.19-.53.07a6.740 6.740 0 0 1-3.370-2.940c-.25-.44.25-.41.73-1.360.08-.17.04-.3-.02-.43-.06-.12-.55-1.330-.76-1.820-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.3-.22.25-.86.84-.86 2.060 0 1.210.89 2.390 1.010 2.550.12.17 1.750 2.670 4.240 3.740 1.570.68 2.190.74 2.980.62.48-.07 1.460-.6 1.670-1.170.2-.58.2-1.070.14-1.180-.06-.1-.23-.16-.47-.29Z"/></svg>'
$ISETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>'
$ICHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>'
$IPESSOA = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="6" r="4" fill="currentColor"/><path d="M3 11c1 5 4.500 7 8 7s7-2 8-7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
function Btn($t, $m, $cls = '', $loc = 'conteudo', $un = '') { "<a class='btn $cls' href='$(WaUrl $m)' target='_blank' rel='noopener' data-local='$loc' data-unidade='$un'><span>$IWA $(Esc $t)</span><i>$ISETA</i></a>" }
$dim = @{}
function Img($arq, $alt, $r, $extra = 'loading="lazy"') {
  if (-not (Test-Path "$OUT\assets\img\$arq")) { throw "Imagem ausente: $arq" }
  "<img src='${r}assets/img/$arq' alt='$(Esc $alt)' $extra>"
}
function Inline($s, $r) {
  $s = [regex]::Replace($s, '\*\*(.+?)\*\*', '<strong>$1</strong>')
  [regex]::Replace($s, '\[([^\]]+)\]\(([^)]+)\)', { param($m)
    # link externo (http...) abre em outra aba; âncora (#...) fica na página
    if ($m.Groups[2].Value -match '^https?://') { return "<a href='$($m.Groups[2].Value)' target='_blank' rel='noopener'>$($m.Groups[1].Value)</a>" }
    if ($m.Groups[2].Value -match '^#') { return "<a href='$($m.Groups[2].Value)'>$($m.Groups[1].Value)</a>" }
    if (-not $P.Contains($m.Groups[2].Value)) { throw "Link inexistente: $($m.Value)" }; "<a href='$r$($m.Groups[2].Value)/'>$($m.Groups[1].Value)</a>" })
}
function Texto-Html($txt, $r) {
  $h = New-Object System.Text.StringBuilder; $ab = ''
  foreach ($l in $txt -split "`n") {
    $t = if ($l -match '^- ') { 'ul' } elseif ($l -match '^\d+\. ') { 'ol' } else { '' }
    if ($ab -and $t -ne $ab) { [void]$h.Append("</$ab>"); $ab = '' }
    if ($t -and -not $ab) { [void]$h.Append("<$t>"); $ab = $t }
    if ($t) { [void]$h.Append('<li>' + (Inline ($l -replace '^(- |\d+\. )', '') $r) + "</li>") }
    elseif ($l -match '^## (.+)') { [void]$h.Append("<h2>$(Inline $Matches[1] $r)</h2>") }
    elseif ($l -match '^> (.+)') { [void]$h.Append("<p class='chave'>$(Inline $Matches[1] $r)</p>") }
    elseif ($l.Trim()) { [void]$h.Append("<p>$(Inline $l $r)</p>") }
    [void]$h.Append("`n")
  }
  if ($ab) { [void]$h.Append("</$ab>") }
  $h.ToString()
}
# Resposta do FAQ: [texto](página) vira link na página; no schema fica só o texto
function FaqTx($s) { [regex]::Replace((Esc $s), '\[([^\]]+)\]\(([^)]+)\)', { param($m) if (-not $P.Contains($m.Groups[2].Value)) { throw "Link inexistente no FAQ: $($m.Value)" }; "<a href='$r$($m.Groups[2].Value)/'>$($m.Groups[1].Value)</a>" }) }
function FaqHtml($f) { if (-not $f.Count) { return '' }; '<div class="faq">' + (($f | ForEach-Object { "<details><summary>$(Esc $_[0])</summary><div><p>$(FaqTx $_[1])</p></div></details>" }) -join "`n") + '</div>' }
# Cartões de destaque da página inicial: cor e ícone próprios para cada cuidado
$DEST = @{
  'odontopediatria/frenectomia-a-laser' = @('#b03a5b', '#f2a7bb', '<path d="M3.5 9.5c1.6 6.8 15.4 6.8 17 0"/><path d="M3.5 9.5h17"/><path class="cor" d="M9.3 12.8c0 4.4 5.4 4.4 5.4 0"/><path d="M12 2.5v3M10.5 4h3"/>')
  'odontopediatria/primeira-consulta-bebe' = @('#256e62', '#7EC7BE', '<circle cx="12" cy="13" r="7.5"/><path d="M10.5 5.7c-.3-1.8 1.2-3.1 2.8-2.4.8.4.6 1.6-.3 1.6"/><path d="M9.5 15.5c1.4 1.3 3.6 1.3 5 0"/><path class="cor" d="M9.2 11.8v.1M14.8 11.8v.1"/>')
  'odontopediatria/atendimento-autismo-tea' = @('#2b7bb9', '#9fd3f2', '<path d="M7 8.5a3.5 3.5 0 1 0 0 7c2.3 0 3.4-1.7 5-3.5s2.7-3.5 5-3.5a3.5 3.5 0 1 1 0 7c-2.3 0-3.4-1.7-5-3.5S9.3 8.5 7 8.5z"/>')
  'prevencao-e-limpeza-infantil' = @('#3d8230', '#81C06B', '<path d="M7.5 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 3 1.3 4.3 1.8 7.3.4 2.7 1 5.5 2.5 5.5 1.7 0 1.5-4.5 3.7-4.5s2 4.5 3.7 4.5c1.5 0 2.1-2.8 2.5-5.5.5-3 1.8-4.3 1.8-7.3 0-2.4-1.3-4.2-3.5-4.2-2 0-2.7 1-4.5 1s-2.5-1-4.5-1z"/><path class="cor" d="M19.5 1.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>')
  'odontopediatria/sedacao-odontologica' = @('#5C3D67', '#c7a3d6', '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.3 6.3 0 0 0 10 10z"/><path class="cor" d="M16 3.5v3M14.5 5h3M20 8.5v2M19 9.5h2"/>')
  'odontopediatria/tratamento-de-caries' = @('#a85a12', '#f3c08a', '<path d="M7.5 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 3 1.3 4.3 1.8 7.3.4 2.7 1 5.5 2.5 5.5 1.7 0 1.5-4.5 3.7-4.5s2 4.5 3.7 4.5c1.5 0 2.1-2.8 2.5-5.5.5-3 1.8-4.3 1.8-7.3 0-2.4-1.3-4.2-3.5-4.2-2 0-2.7 1-4.5 1s-2.5-1-4.5-1z"/><circle class="cor" cx="14.3" cy="8.8" r="1.8"/>')
  'odontopediatria/traumatismo-dentario' = @('#c8243b', '#f39aa6', '<path d="M7.5 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 3 1.3 4.3 1.8 7.3.4 2.7 1 5.5 2.5 5.5 1.7 0 1.5-4.5 3.7-4.5s2 4.5 3.7 4.5c1.5 0 2.1-2.8 2.5-5.5.5-3 1.8-4.3 1.8-7.3 0-2.4-1.3-4.2-3.5-4.2-2 0-2.7 1-4.5 1s-2.5-1-4.5-1z"/><path class="cor" d="M12.8 5.5l-2.3 4h3l-2.3 4"/>')
  'odontopediatria/ortodontia-infantil' = @('#7b4f91', '#c7a3d6', '<path d="M3.5 9c2.5 7 14.5 7 17 0"/><path d="M4.5 12h15"/><rect class="cor" x="7" y="10.5" width="2.4" height="3" rx=".6"/><rect class="cor" x="10.8" y="10.5" width="2.4" height="3" rx=".6"/><rect class="cor" x="14.6" y="10.5" width="2.4" height="3" rx=".6"/>')
  'invisalign' = @('#1f7a8c', '#8fd3df', '<path d="M3.5 9c2.5 7.2 14.5 7.2 17 0"/><path class="cor" d="M6.5 10c2.2 4.6 8.8 4.6 11 0"/><path d="M18.5 2.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>')
}
function Destaque($s, $r) { $x = $P[$s]; $d = $DEST[$s]; if (-not $x -or -not $d) { throw "Destaque sem cadastro: $s" }; "<a class='dest' href='$r$s/' style='--dc:$($d[0]);--dc2:$($d[1])'><span class='d-ic'><svg viewBox='0 0 24 24' aria-hidden='true'>$($d[2])</svg></span><span class='d-tx'><strong>$(Esc $x.nome)</strong><span>$(Esc $x.resumo)</span></span><i class='d-seta'>$ISETA</i></a>" }
# Ícones das áreas de atuação (página de odontopediatria). O traço "cor" recebe a cor da área.
$DENTE = '<path d="M7.5 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 3 1.3 4.3 1.8 7.3.4 2.7 1 5.5 2.5 5.5 1.7 0 1.5-4.5 3.7-4.5s2 4.5 3.7 4.5c1.5 0 2.1-2.8 2.5-5.5.5-3 1.8-4.3 1.8-7.3 0-2.4-1.3-4.2-3.5-4.2-2 0-2.7 1-4.5 1s-2.5-1-4.5-1z"/>'
$ICO = @{
  consulta   = '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path class="cor" d="M12 17.6s-2.9-1.6-2.9-3.4c0-1.5 1.9-2 2.9-.8 1-1.2 2.9-.7 2.9.8 0 1.8-2.9 3.4-2.9 3.4z"/>'
  limpeza    = $DEST['prevencao-e-limpeza-infantil'][2]
  bebe       = $DEST['odontopediatria/primeira-consulta-bebe'][2]
  erupcao    = '<path d="M3.5 20.5h17"/><path d="M6.5 20.5v-4M11 20.5v-7.5M15.5 20.5V10"/><path class="cor" d="M15.5 6.5c0-2 1.5-3.5 4-3.5 0 2.2-1.6 3.5-4 3.5zM15.5 6.5c0-1.6-1.2-2.8-3.2-2.8 0 1.8 1.3 2.8 3.2 2.8zM15.5 6.5V10"/>'
  adaptacao  = '<path d="M2.5 13.5h3.5l3.5 3h4a1.8 1.8 0 0 0 0-3.6H11"/><path d="M6 21H2.5v-7.5"/><path d="M13.5 16.5l4.6-2.6a1.8 1.8 0 0 1 2 3L14.5 21H9l-3-2"/><path class="cor" d="M15 9.6s-3-1.7-3-3.6c0-1.6 2-2.1 3-.9 1-1.2 3-.7 3 .9 0 1.9-3 3.6-3 3.6z"/>'
  medo       = '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.3c1.9 2 5.1 2 7 0"/><path class="cor" d="M8.8 9.8v.4M15.2 9.8v.4"/>'
  tea        = $DEST['odontopediatria/atendimento-autismo-tea'][2]
  sedacao    = $DEST['odontopediatria/sedacao-odontologica'][2]
  caries     = $DEST['odontopediatria/tratamento-de-caries'][2]
  canal      = $DENTE + '<path class="cor" d="M10.2 9v6.5M13.8 9v6.5"/>'
  extracao   = '<path d="M8.5 10c-1.6 0-2.5 1.2-2.5 2.9 0 2 .9 2.9 1.3 4.9.3 1.8.7 3.7 1.8 3.7 1.2 0 1-3.1 2.9-3.1s1.7 3.1 2.9 3.1c1.1 0 1.5-1.9 1.8-3.7.4-2 1.3-2.9 1.3-4.9 0-1.7-.9-2.9-2.5-2.9-1.4 0-1.9.7-3.5.7S9.9 10 8.5 10z"/><path class="cor" d="M12 7.5V2.5M9.8 4.6 12 2.4l2.2 2.2"/>'
  trauma     = $DEST['odontopediatria/traumatismo-dentario'][2]
  freio      = '<path d="M3.5 9.5c1.6 6.8 15.4 6.8 17 0"/><path d="M3.5 9.5h17"/><path class="cor" d="M9.3 12.8c0 4.4 5.4 4.4 5.4 0"/><circle cx="18" cy="4.5" r="2.2"/><path d="M19.6 6.1l1.6 1.6"/>'
  laser      = $DEST['odontopediatria/frenectomia-a-laser'][2]
  ortodontia = '<path d="M3.5 9c2.5 7 14.5 7 17 0"/><path d="M3.5 9h17"/><path class="cor" d="M8 11.2v2.4M12 11.8v2.6M16 11.2v2.4"/>'
  ortopedia  = '<path d="M5.5 18.5c0-7 2.9-11.5 6.5-11.5s6.5 4.5 6.5 11.5"/><path d="M8.5 18.5c0-4.8 1.6-8 3.5-8s3.5 3.2 3.5 8"/><path class="cor" d="M2.5 10.5 4.8 8.2M4.8 8.2v2.6M4.8 8.2H2.2M21.5 10.5l-2.3-2.3M19.2 8.2v2.6M19.2 8.2h2.6"/>'
  aparelho   = $DEST['odontopediatria/ortodontia-infantil'][2]
  invisalign = $DEST['invisalign'][2]
}
# {{pilar:Nº|âncora|Título|Frase|foto|descrição da foto|cor  + linhas "- Nome | página | ícone | texto opcional"}}
function Pilar($txt, $r) {
  $ls = @($txt -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $c = @($ls[0] -split '\|' | ForEach-Object { $_.Trim() })
  $it = foreach ($l in $ls[1..($ls.Count - 1)]) {
    $a = @(($l -replace '^-\s*', '') -split '\|' | ForEach-Object { $_.Trim() })
    $s = $a[1]; $ic = $ICO[$a[2]]; if (-not $ic) { throw "Ícone inexistente: $($a[2])" }
    if ($s -and -not $P.Contains($s)) { throw "Serviço inexistente: $s" }
    $res = if ($a.Count -gt 3 -and $a[3]) { $a[3] } elseif ($s) { $P[$s].resumo } else { '' }
    $tx = "<span class='pl-ic'><svg viewBox='0 0 24 24' aria-hidden='true'>$ic</svg></span><span class='pl-tx'><strong>$(Esc $a[0])</strong><span>$(Esc $res)</span></span>"
    if ($s) { "<li><a class='pl' href='$r$s/'>$tx<i class='pl-seta'>$ISETA</i></a></li>" } else { "<li><div class='pl pl-sem'>$tx</div></li>" }
  }
  $inv = if ([int]$c[0] % 2 -eq 0) { ' inv' } else { '' }
  "<section class='pilar t-$($c[6])$inv' id='$($c[1])' aria-labelledby='$($c[1])-t'><div class='wrap pilar-in'><div class='pilar-cab'><p class='pilar-n'><b>$($c[0])</b><span>Área de atuação</span></p><h2 id='$($c[1])-t'>$(Esc $c[2])</h2><p class='pilar-fr'>$(Esc $c[3])</p><div class='pilar-foto'>$(Img $c[4] $c[5] $r)</div></div><ul class='pilar-lista'>$($it -join '')</ul></div></section>"
}
function Card($s, $r) { $x = $P[$s]; if (-not $x) { throw "Serviço inexistente: $s" }; "<a class='serv' href='$r$s/'><h3>$(Esc $x.nome) $ISETA</h3><p>$(Esc $x.resumo)</p></a>" }
function FotoProf($x, $r) { if ($x.foto -and $x.moldura) { if ($x.moldura -eq 'studio') { "<span class='mold mold-st' style=--mc:#9C946B>$(Img $x.foto $x.nome $r)</span>" } else { "<span class=mold style=--mc:$($x.moldura)>$(Img $x.foto $x.nome $r)</span>" } } elseif ($x.foto) { Img $x.foto $x.nome $r } else { "<span class='semfoto'>$(Img $(if ($x.marca -eq 'studio') { 'logo-studio-marca.webp' } else { 'logo-branco.webp' }) '' $r)</span>" } }
function Cro($x) { if ($x.crosp) { "CROSP $($x.crosp)" } else { 'CROSP a confirmar' } }
function ProfCard($s, $r) { $x = $P["equipe/$s"]; if (-not $x) { throw "Prof: $s" }; "<a class='prof' data-cat='$($x.cat)' data-marca='$($x.marca)' href='${r}equipe/$s/'><span class='ft'>$(FotoProf $x $r)</span><h3>$(Esc $x.nome)</h3><span>$(Esc $x.area)</span><span class='reg'>$(Cro $x)</span></a>" }
function ArtCard($s, $r) {
  # Cartão do artigo: usa "capa:" (ilustração padronizada) e "cartao:" (texto curto) quando existirem
  $x = $P[$s]; $i = $x.img -split '\|'
  if ($x.capa) { $foto = Img $x.capa '' $r "loading='lazy' class='capa'" } else { $c = if ($x.img -match '^blog-') { '' } else { 'class="forma"' }; $foto = Img $i[0] $i[1] $r "loading='lazy' $c" }
  $txt = if ($x.cartao) { $x.cartao } else { $x.desc }
  "<a class='art' href='$r$s/'>$foto<small>$(Esc $x.tema)</small><h3>$(Esc $x.nome)</h3><p>$(Esc $txt)</p></a>"
}
$servicos = @($P.Values | Where-Object { $_.tipo -eq 'servico' })
$profs = @($P.Values | Where-Object { $_.tipo -eq 'prof' })
$arts = @($P.Values | Where-Object { $_.tipo -eq 'artigo' })
$unids = @($P.Values | Where-Object { $_.tipo -eq 'unidade' })

function Unidades($r) {
  # Mapa do Google já aberto, com o pin de cada unidade
  $pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>'
  $rota = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>'
  '<div class="unids">' + (($unids | ForEach-Object {
    $q = [Uri]::EscapeDataString($_.mapa)
    "<article class='unid'><div class='u-mapa'><iframe src='https://maps.google.com/maps?q=$q&amp;z=16&amp;output=embed' title='Mapa da unidade $(Esc $_.nome)' loading='lazy' referrerpolicy='no-referrer-when-downgrade' allowfullscreen></iframe><a class='u-rota' href='https://www.google.com/maps/dir/?api=1&amp;destination=$q' target='_blank' rel='noopener'>$rota Como chegar</a></div><div class='u-info'><span class='u-tag'>Unidade</span><h3>$(Esc $_.nome)</h3><p class='u-end'><i>$pin</i><span>$(Esc $_.endereco)<br>$(Esc $_.bairro), São Paulo/SP</span></p><p>$(Esc $_.lead)</p><p class='u-mais'><a class='liga' href='$r$($_.slug)/'>Conhecer a unidade</a></p></div></article>" }) -join '') + '</div>'
}
# Chamada padronizada das páginas de serviço (marcador {{particular}}): leva à página de atendimento particular
function Particular($r) { "<aside class='partic' aria-label='Atendimento particular'><span class='partic-ic' aria-hidden='true'><svg viewBox='0 0 24 24'><path d='M12 21V11'/><path d='M12 11c0-4 2.6-6.6 7-7 0 4.4-2.6 7-7 7z'/><path d='M12 14c0-3.2-2.2-5.4-6-5.6 0 3.6 2.2 5.6 6 5.6z'/></svg></span><div class='partic-tx'><strong>Atendimento exclusivamente particular</strong><p>Consultas individualizadas, tempo de qualidade e possibilidade de reembolso, conforme as condições do seu plano odontológico.</p></div><a class='partic-l' href='${r}atendimento-particular/'>Saiba por que escolhemos o atendimento particular<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 12h14M13 6l6 6-6 6'/></svg></a></aside>" }
function Lado($r, $x) {
  $eq = Lista $x.equipe | ForEach-Object { $e = $P["equipe/$_"]; $f = if ($e.foto) { Img $e.foto '' $r } else { $IPESSOA }; "<li><a class='mini' href='${r}equipe/$_/'><span>$f</span><div><strong>$(Esc $e.nome)</strong>$(Esc $e.area)</div></a></li>" }
  $h = "<aside class='lado'><div class='caixa'><h3>Agende uma consulta</h3><p>Conte o que está acontecendo e indicamos o profissional e a unidade.</p>$(Btn 'Quero agendar' $x.wa 'btn-p' 'lateral')</div>"
  if ($eq) { $h += "<div class='caixa'><h3>Quem cuida</h3><ul>$($eq -join '')</ul></div>" }
  $h + "<div class='caixa'><h3>Onde</h3><ul>$(($unids | ForEach-Object { "<li><a href='$r$($_.slug)/'>$(Esc $_.nome)</a><br>$(Esc $_.endereco)</li>" }) -join '')</ul></div></aside>"
}
# ---------- artigos da Central de conhecimento: layout editorial (CSS/JS prefixo ce-) ----------
# Campos opcionais: linha (linha fina), legenda, capa-pend, autor, publicado (aaaa-mm-dd), palavras, refs ("Título|url; Título|url").
# Texto: "## " seção (entra no índice), "### " subtítulo, "> " resposta rápida, "+ [texto](página)" leia também,
# bloco ":::fecho ... :::" = fechamento com o botão de agendar.
$PTBR = [Globalization.CultureInfo]'pt-BR'
function Ancora($s) { $n = ($s -replace '\*\*|\[|\]\([^)]*\)', '').Normalize([Text.NormalizationForm]::FormD); $o = -join ($n.ToCharArray() | Where-Object { [Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne 'NonSpacingMark' }); ($o.ToLower() -replace '[^a-z0-9]+', '-').Trim('-') }
function CeTexto($txt, $r) {
  $h = New-Object System.Text.StringBuilder; $ab = ''; $toc = New-Object System.Collections.ArrayList
  foreach ($l in $txt -split "`n") {
    $t = if ($l -match '^- ') { 'ul' } elseif ($l -match '^\d+\. ') { 'ol' } else { '' }
    if ($ab -and $t -ne $ab) { [void]$h.Append("</$ab>"); $ab = '' }
    if ($t -and -not $ab) { [void]$h.Append("<$t>"); $ab = $t }
    if ($t) { [void]$h.Append('<li>' + (Inline ($l -replace '^(- |\d+\. )', '') $r) + '</li>') }
    elseif ($l -match '^## (.+)') { $id = Ancora $Matches[1]; [void]$toc.Add(@($id, $Matches[1])); [void]$h.Append("<h2 id='$id'>$(Inline $Matches[1] $r)</h2>") }
    elseif ($l -match '^### (.+)') { [void]$h.Append("<h3>$(Inline $Matches[1] $r)</h3>") }
    elseif ($l -match '^> (.+)') { [void]$h.Append("<div class='ce-resposta'><p class='ce-rot'>Resposta rápida</p><p>$(Inline $Matches[1] $r)</p></div>") }
    elseif ($l -match '^\+ (.+)') { [void]$h.Append("<p class='ce-veja'><span>Leia também</span>$(Inline $Matches[1] $r)</p>") }
    # linha que começa com "<" entra como HTML (blocos próprios de um artigo, ex.: sequência visual); {{r}} = raiz do site
    elseif ($l -match '^\s*<') { [void]$h.Append($l.Replace('{{r}}', $r)) }
    elseif ($l.Trim()) { [void]$h.Append("<p>$(Inline $l $r)</p>") }
    [void]$h.Append("`n")
  }
  if ($ab) { [void]$h.Append("</$ab>") }
  @{ html = $h.ToString(); toc = $toc }
}
function CeRefs($x) { if ($x.refs) { @($x.refs -split ';' | ForEach-Object { $a = $_.Trim() -split '\|', 2; if ($a[0]) { , @($a[0].Trim(), "$($a[1])".Trim()) } }) } elseif ($x.ref) { , @(, @($x.ref, '')) } else { @() } }
function ArtEditorial($x, $r) {
  $i = "$($x.img)" -split '\|'
  $corpo = $x.corpo; $fe = ''
  if ($corpo -match '(?ms)^:::fecho\s*\n(.*?)^:::\s*$') { $fe = $Matches[1].Trim(); $corpo = $corpo.Replace($Matches[0], '') }
  # ":::topo ... :::" = HTML logo abaixo do cabeçalho (antes da capa); ":::bruto ... :::" = HTML no meio do texto. Aceitam {{btn:Texto}}, {{ico-seta}} e {{r}}
  $Bruto = { param($s) $s = [regex]::Replace($s, '\{\{btn:([^}]+)\}\}', { param($m) Btn $m.Groups[1].Value $x.wa '' 'artigo' }); $s.Replace('{{ico-seta}}', $ISETA).Replace('{{r}}', $r) }
  $topo = ''; if ($corpo -match '(?ms)^:::topo\s*\n(.*?)^:::\s*$') { $topo = & $Bruto $Matches[1].Trim(); $corpo = $corpo.Replace($Matches[0], '') }
  $br = New-Object System.Collections.ArrayList
  $corpo = [regex]::Replace($corpo, '(?ms)^:::bruto\s*\n(.*?)^:::\s*$', { param($m) [void]$br.Add((& $Bruto $m.Groups[1].Value.Trim())); "@@bruto$($br.Count - 1)@@" })
  $c = CeTexto $corpo $r
  if ($br.Count) { $c.html = [regex]::Replace($c.html, '<p>@@bruto(\d+)@@</p>', { param($m) $br[[int]$m.Groups[1].Value] }) }
  $toc = [Collections.ArrayList]@($c.toc)
  # autoria: autor (se houver) e revisor clínico
  $au = if ($x.autor) { $P["equipe/$($x.autor)"] }; $rv = if ($x.revisor) { $P["equipe/$($x.revisor)"] }
  $quem = if ($au) { $au } else { $rv }
  $pub = if ($x.publicado) { [datetime]::ParseExact($x.publicado, 'yyyy-MM-dd', $null) } else { Get-Date }
  $palavrasTx = ([regex]::Matches("$($x.corpo -replace '(?s)<svg.*?</svg>|<[^>]+>', ' ') $(($x.faq | ForEach-Object { $_ -join ' ' }) -join ' ')", '\w+')).Count
  $min = [math]::Max(2, [math]::Round($palavrasTx / 200))
  $assin = if ($au) { "Por <a href='${r}equipe/$($x.autor)/'>$(Esc $au.nome)</a>, odontopediatra · $(Cro $au)" } else { 'Por Equipe Family Tree' }
  if ($rv -and $rv -ne $au) { $assin += "<br>Revisão clínica: <a href='${r}equipe/$($x.revisor)/'>$(Esc $rv.nome)</a>, $(Cro $rv)" }
  $av = if ($quem -and $quem.foto) { "<span class='ce-av'>$(Img $quem.foto '' $r)</span>" } else { '' }
  $pend = if ($x.revisado -ne 'sim') { "<p class='pend'>Rascunho: $(if($au){'autoria e '})revisão clínica aguardando a aprovação de $(Esc $quem.nome) antes da publicação.</p>" } else { '' }
  $cab = "<header class='ce-cab'><div class='wrap'><div class='ce-cab-in'>$(Migas $x $r)<p class='ce-tema'>$(Esc $x.tema)</p><h1>$(Esc $x.nome)</h1><p class='ce-linha'>$(Esc $(if ($x.linha) { $x.linha } else { $x.desc }))</p><div class='ce-assina'>$av<div><p>$assin</p><p class='ce-meta'><time datetime='$($pub.ToString('yyyy-MM-dd'))'>Atualizado em $($pub.ToString("d 'de' MMMM 'de' yyyy", $PTBR))</time><span aria-hidden='true'>·</span><span>$min min de leitura</span></p></div></div>$pend</div></div></header>"
  # capa: foto do artigo (img:) com legenda; "capa-pend:" mostra aviso de foto provisória
  $capa = if ($i[0] -and $i[0] -notmatch '\.svg$') { "<div class='wrap'><figure class='ce-capa'>$(Img $i[0] $i[1] $r 'fetchpriority="high"')$(if($x.legenda){"<figcaption>$(Esc $x.legenda)</figcaption>"})$(if($x.'capa-pend'){"<p class='pend'>$(Esc $x.'capa-pend')</p>"})</figure></div>" } else { '' }
  # fechamento: texto próprio (:::fecho) ou um padrão discreto
  $feTx = if ($fe) { (CeTexto $fe $r).html } else { '<h2>Cuidado desde os primeiros anos</h2><p>Se ficou alguma dúvida, nossa equipe pode avaliar o caso do seu filho e orientar os próximos passos com calma.</p>' }
  if ($feTx -match "<h2 id='([^']+)'>(.+?)</h2>") { [void]$toc.Add(@($Matches[1], ($Matches[2] -replace '<[^>]+>', ''))) }
  $fecho = "<section class='ce-fecho'>$feTx<div class='ce-fecho-acoes'>$(Btn $(if ($x.chamada) { $x.chamada } else { 'Agendar uma consulta' }) $x.wa '' 'artigo')<p>Unidades <a href='${r}odontopediatra-faria-lima/'>Faria Lima</a> e <a href='${r}odontopediatra-vila-clementino/'>Vila Clementino</a>, em São Paulo. <a href='${r}atendimento-particular/'>Atendimento particular</a>.</p></div></section>"
  $faq = ''; if ($x.faq.Count) { [void]$toc.Add(@('perguntas-frequentes', 'Perguntas frequentes')); $faq = "<section class='ce-faq'><h2 id='perguntas-frequentes'>Perguntas frequentes</h2>$(FaqHtml $x.faq)</section>" }
  $rf = CeRefs $x; $refs = ''
  if ($rf.Count) { [void]$toc.Add(@('referencias', 'Referências')); $refs = "<section class='ce-refs'><h2 id='referencias'>Referências</h2><ol>$(($rf | ForEach-Object { if ($_[1]) { "<li><a href='$(Esc $_[1])' target='_blank' rel='noopener'>$(Esc $_[0])</a></li>" } else { "<li>$(Esc $_[0])</li>" } }) -join '')</ol><p class='ce-nota'>Conteúdo informativo, que não substitui a avaliação individual por um profissional. Cada criança deve ser orientada de acordo com a sua idade, a sua história de saúde e as suas necessidades.</p></section>" }
  $bio = if ($quem) { "<aside class='ce-autor' aria-label='Sobre a autoria'>$(if($quem.foto){"<span class='ce-av ce-av-g'>$(Img $quem.foto '' $r)</span>"})<div><p class='ce-rot'>$(if($au){'Sobre a autora'}else{'Revisão clínica'})</p><p class='ce-autor-n'><a href='${r}$($quem.slug)/'>$(Esc $quem.nome)</a></p><p class='ce-autor-c'>$(Esc $quem.area) · $(Cro $quem)</p><p>$(Esc $quem.resumo)</p></div></aside>" } else { '' }
  $ind = "<aside class='ce-lado'><details class='ce-indice'><summary>Neste artigo</summary><ol>$(($toc | ForEach-Object { "<li><a href='#$($_[0])'>$(Inline $_[1] $r)</a></li>" }) -join '')</ol></details></aside>"
  $rel = Lista $x.rel | ForEach-Object { $y = $P[$_]; if (-not $y) { throw "Página relacionada inexistente: $_" }; "<li><a href='$r$_/'><strong>$(Esc $y.nome)</strong><span>$(Esc $(if ($y.resumo) { $y.resumo } else { $y.desc }))</span></a></li>" }
  $mais = if ($rel) { "<section class='ce-mais'><div class='wrap'><h2>Para continuar</h2><ul class='ce-rel'>$($rel -join '')</ul></div></section>" } else { '' }
  "<div class='ce-prog' aria-hidden='true'><i></i></div><article class='ce'>$cab$topo$capa<div class='wrap ce-grade'>$ind<div class='ce-texto'>$($c.html)$fecho$faq$refs$bio</div></div></article>$mais"
}
$FASES = @(
  @('Gestação', 'gestante.webp', 'O cuidado começa antes de nascer', 'A gestação é o momento de cuidar da saúde bucal da mãe e preparar a família para a chegada do bebê.', @('Pré-natal odontológico', 'Prevenção e cuidados bucais durante a gestação', 'Preparação para a amamentação', 'Orientações sobre chupetas e mamadeiras', 'Primeiros cuidados com a saúde bucal do bebê'), 'odontopediatria/pre-natal-odontologico', 'Saiba mais', 'Gestante em consulta de pré-natal odontológico'),
  @('0 a 6 meses', 'amamentacao.webp', 'Os primeiros cuidados', 'Nos primeiros meses de vida, o acompanhamento odontopediátrico auxilia na amamentação e na avaliação do desenvolvimento oral do bebê.', @('Consultoria de amamentação', 'Avaliação do freio lingual', 'Avaliação das funções orais do bebê', 'Orientações sobre hábitos de sucção', 'Preparação para o nascimento dos primeiros dentes'), 'odontopediatria/primeira-consulta-bebe', 'Saiba mais', 'Mães com seus bebês na Family Tree'),
  @('6 meses a 2 anos', 'fase-6m-2-anos.jpg', 'Primeiros dentes, grandes descobertas', 'O nascimento dos primeiros dentes marca uma fase importante para estabelecer hábitos saudáveis e construir uma relação positiva com o dentista.', @('Acompanhamento do nascimento dos dentes', 'Orientações sobre escovação e uso do flúor', 'Introdução alimentar e prevenção de cáries', 'Avaliação do desenvolvimento bucal', 'Adaptação e construção de vínculo com o dentista'), 'odontopediatria/nascimento-primeiros-dentes', 'Saiba mais', 'Odontopediatra brinca com um tigre de pelúcia e escova de dentes com um bebê no colo do pai e seu irmão'),
  @('3 a 5 anos', 'fase-3-5-anos.jpg', 'Aprendendo a cuidar do sorriso', 'Uma fase de descobertas e desenvolvimento da autonomia, em que experiências positivas ajudam a construir hábitos saudáveis para toda a vida.', @('Prevenção e tratamento de cáries', 'Desenvolvimento da autonomia na escovação', 'Acompanhamento dos dentes de leite', 'Avaliação da mordida e do crescimento dos maxilares', 'Adaptação e manejo do medo de dentista'), 'prevencao-e-limpeza-infantil', 'Saiba mais', 'Odontopediatra mostra um modelo de boca e um sorvete de feltro a uma menina'),
  @('6 a 9 anos', 'fase-6-9-anos.jpg', 'Um sorriso em transformação', 'A troca dos dentes de leite pelos permanentes exige um olhar atento ao crescimento, à formação da mordida e ao desenvolvimento do sorriso.', @('Acompanhamento da troca dos dentes', 'Proteção dos primeiros dentes permanentes', 'Avaliação ortodôntica preventiva', 'Ortopedia funcional dos maxilares, quando indicada', 'Prevenção de cáries e acompanhamento da higiene bucal'), 'odontopediatria/ortopedia-funcional-dos-maxilares', 'Saiba mais', 'Menino escova os dentes de um dinossauro com a odontopediatra'),
  @('10 a 17 anos', 'ortodontia-adolescente.webp', 'Saúde, autoestima e confiança', 'Na adolescência, o cuidado com o sorriso acompanha as mudanças físicas, o desenvolvimento da autonomia e a construção da autoestima.', @('Ortodontia e alinhadores transparentes', 'Prevenção de cáries e problemas gengivais', 'Estética dentária na adolescência', 'Acompanhamento do desenvolvimento da dentição permanente', 'Incentivo à responsabilidade com a saúde bucal'), 'odontopediatria/ortodontia-infantil', 'Saiba mais', 'Adolescente sorri com aparelho ortodôntico'),
  @('Adultos', 'studio-adulto.webp', 'O cuidado continua por toda a vida', 'Na Family Tree Studio, oferecemos um atendimento odontológico especializado para adultos, unindo saúde, estética, função e bem-estar.', @('Odontologia preventiva e clínica geral', 'Estética dentária e clareamento', 'Ortodontia e Invisalign®', 'Reabilitação oral', 'Cirurgias odontológicas'), 'family-tree-studio', 'Conheça a Family Tree Studio', 'Paciente adulta em atendimento odontológico'))
# Foto de fase no mesmo estilo das artes .webp: recorte orgânico, tracejados e dois selos (lupa vermelha + ícone verde da fase)
function FaseArte($img, $alt, $r, $k) {
  $dente = "<path d='M10.5 4.5c-3.5 0-6 2.8-6 7 0 3.3 1.3 5.2 2 8.5.8 4 1.3 7.5 3.3 7.5 2.2 0 2.2-5.5 6.2-5.5s4 5.5 6.2 5.5c2 0 2.5-3.5 3.3-7.5.7-3.3 2-5.2 2-8.5 0-4.2-2.5-7-6-7-2.2 0-3.4 1.3-5.5 1.3s-3.3-1.3-5.5-1.3z'/>"
  $ic = switch -Wildcard ($img) {
    '*6m-2*' { "<g transform='translate(-31 -28) scale(1.9)' fill='#fff'>$dente</g><path d='M30 -44l4 10 10 4-10 4-4 10-4-10-10-4 10-4z' fill='#fff'/>" }
    '*3-5*'  { "<g transform='rotate(-38)' fill='#fff'><rect x='-44' y='-6' width='62' height='12' rx='6'/><rect x='14' y='-10' width='30' height='20' rx='6'/><rect x='17' y='-27' width='5' height='15' rx='2'/><rect x='25' y='-27' width='5' height='15' rx='2'/><rect x='33' y='-27' width='5' height='15' rx='2'/></g>" }
    default  { "<g transform='translate(-44 -2) scale(1)' fill='#fff'>$dente</g><g transform='translate(-4 -30) scale(1.5)' fill='#fff'>$dente</g><path d='M-30 -10C-30 -30-16 -40-2 -38' fill='none' stroke='#fff' stroke-width='5' stroke-linecap='round'/><path d='M-8 -46l10 8-11 6z' fill='#fff'/>" }
  }
  # enquadramento vertical (foto 640x853 vira 530x706; o recorte mostra ~420 de altura)
  $y = switch -Wildcard ($img) { '*3-5*' { -110 } '*6-9*' { -175 } '*6m-2*' { 0 } default { -20 } }
  "<svg class='fase-arte' viewBox='0 0 600 480' role='img' aria-label='$(Esc $alt)'><defs><clipPath id='fa$k'><path d='M70 190C60 120 130 92 210 82 300 70 330 12 420 22 520 32 562 110 552 200 542 290 522 380 422 400 322 420 252 382 172 392 92 402 42 342 50 282 55 242 76 230 70 190Z'/></clipPath></defs>" +
  "<image href='${r}assets/img/$img' x='40' y='$y' width='530' height='706' clip-path='url(#fa$k)'/>" +
  "<path d='M8 310C40 262 118 248 146 190 162 156 158 128 150 100' fill='none' stroke='#E31832' stroke-width='3' stroke-dasharray='10 9'/>" +
  "<path d='M330 14C430 50 566 112 590 196 610 262 528 300 486 350 450 392 400 436 300 452' fill='none' stroke='#7EC7BE' stroke-width='3' stroke-dasharray='10 9'/>" +
  "<g transform='translate(150 84)'><circle r='52' fill='#E31832'/><g transform='translate(-19 -21) scale(.8)' fill='#fff'>$dente</g><circle cx='-6' cy='-8' r='24' fill='none' stroke='#fff' stroke-width='7'/><path d='M11 9l17 17' stroke='#fff' stroke-width='10' stroke-linecap='round'/></g>" +
  "<g transform='translate(440 398)'><circle r='64' fill='#7EC7BE'/>$ic</g></svg>"
}
function Trilha($x) { $t = @(, @('Início', 'home')); if ($x.tipo -eq 'servico' -and $x.slug -ne 'invisalign') { $t += , $(if ($x.marca -eq 'studio') { @('Family Tree Studio', 'family-tree-studio') } else { @('Odontopediatria', 'odontopediatria') }) } elseif ($x.tipo -eq 'prof') { $t += , @('Nossa equipe', 'equipe') } elseif ($x.tipo -eq 'unidade') { $t += , @('Unidades', 'unidades') } elseif ($x.tipo -eq 'artigo') { $t += , @('Central de conhecimento', 'blog') }; $t += , @($x.nome, $x.slug); , $t }
function Migas($x, $r) { $t = Trilha $x; $o = @(); for ($i = 0; $i -lt $t.Count; $i++) { $n = Esc $t[$i][0]; if ($i -eq $t.Count - 1) { $o += "<span aria-current='page'>$n</span>" } else { $h = if ($t[$i][1] -eq 'home') { if ($r) { $r } else { './' } } else { "$r$($t[$i][1])/" }; $o += "<a href='$h'>$n</a><span aria-hidden='true'>/</span>" } }; "<nav class='migas' aria-label='Você está em'>$($o -join '')</nav>" }
function Topo($x, $r, $h1, $lead, $img, $alt, $btn = $true) {
  $tag = if ($x.fase) { "<span class='tag'>$(Esc $x.fase)</span>" } elseif ($x.marca -eq 'studio') { '<span class="tag">Family Tree Studio</span>' } else { '' }
  "<section class='heroi'><div class='wrap heroi-in' $(if(-not $img){'style="grid-template-columns:minmax(0,1fr)"'})><div class='heroi-tx'>$(Migas $x $r)$tag<h1>$(Esc $h1)</h1><p class='lead'>$(Esc $lead)</p>$(if($btn){"<div class='acoes'>$(Btn 'Quero agendar' $x.wa '' 'topo')</div>"})</div>$(if($img){Img $img $alt $r 'fetchpriority="high"'})</div></section>"
}
function Menu($r, $x) {
  $li = { param($ls) ($ls | ForEach-Object { "<li><a href='$r$_/'>$(Esc $P[$_].nome)</a></li>" }) -join '' }
  $a = { param($s) if ($x.slug -eq $s) { 'class="aqui"' } }
  @"
<nav class="nav" id="menu" aria-label="Principal">
<div><button aria-expanded="false">Odontopediatria $ICHEV</button><div class="drop"><div class="wrap">
<div><h3>Amamentação e freio lingual</h3><ul>$(& $li @('consultoria-de-amamentacao'))<li><a href='${r}odontopediatria/avaliacao-lingua-presa/'>Avaliação de Frenectomia Lingual</a></li>$(& $li @('odontopediatria/frenectomia-a-laser'))</ul></div>
<div><h3>Prevenção</h3><ul><li><a href="${r}odontopediatria/">Visão geral</a></li>$(& $li @('odontopediatria/pre-natal-odontologico','odontopediatria/primeira-consulta-bebe','odontopediatria/nascimento-primeiros-dentes','odontopediatria/primeira-consulta','prevencao-e-limpeza-infantil'))</ul></div>
<div><h3>Adaptação</h3><ul>$(& $li @('odontopediatria/adaptacao-e-medo-de-dentista','odontopediatria/atendimento-autismo-tea','odontopediatria/sedacao-odontologica'))</ul></div>
<div><h3>Tratamentos</h3><ul>$(& $li @('odontopediatria/tratamento-de-caries','odontopediatria/tratamento-de-canal-infantil','odontopediatria/traumatismo-dentario','odontopediatria/ortopedia-funcional-dos-maxilares','odontopediatria/ortodontia-infantil','invisalign','odontopediatria/estetica-dentaria-infantil'))</ul></div></div></div></div>
<div><button aria-expanded="false">A clínica $ICHEV</button><div class="drop"><div class="wrap">
<div><h3>Conheça</h3><ul>$(& $li @('sobre-a-family-tree','tecnologia-e-inovacao','atendimento-particular'))</ul></div>
<div><h3>Unidades</h3><ul>$(& $li @('odontopediatra-faria-lima','odontopediatra-vila-clementino'))</ul></div></div></div></div>
<a href="${r}equipe/" $(& $a 'equipe')>Equipe</a><a href="${r}blog/" $(& $a 'blog')>Conteúdo</a><a href="${r}contato/" $(& $a 'contato')>Contato</a>
<div><button aria-expanded="false">Family Tree Studio $ICHEV</button><div class="drop"><div class="wrap">
<div><h3>Odontologia para adultos</h3><ul><li><a href="${r}family-tree-studio/">Visão geral</a></li>$(& $li @('invisalign'))</ul></div></div></div></div></nav>
"@
}
function Rodape($r) {
  # Rodapé enxuto: só unidades e contatos.
  $ig = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.500"/><circle cx="12" cy="12" r="4.200"/><circle cx="17.400" cy="6.600" r="1.100" fill="currentColor" stroke="none"/></svg>'
  $pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>'
  $un = ($unids | ForEach-Object { "<a class='rod-u' href='$r$($_.slug)/'><i>$pin</i><span><b>Unidade $(Esc $_.nome)</b>$(Esc $_.endereco)<br>$(Esc $_.bairro), São Paulo/SP</span></a>" }) -join ''
  @"
<footer class="rodape"><div class="tri"></div><div class="wrap">
<div class="rod-g"><a class="rod-logo" href="$(if($r){$r}else{'./'})"><img src="${r}assets/img/logo-branco.webp" width="180" height="60" alt="Family Tree Odontologia" loading="lazy"></a>
<div class="rod-unid">$un</div>
<div class="rod-cont"><a class="rod-c" href="$(WaUrl 'Olá! Gostaria de agendar uma consulta na Family Tree.')" target="_blank" rel="noopener" data-local="rodape"><i>$IWA</i><span><small>WhatsApp</small>(11) 97575-8205</span></a><a class="rod-c" href="https://www.instagram.com/fernandaabreuodontopediatra/" target="_blank" rel="noopener"><i>$ig</i><span><small>Instagram</small>@fernandaabreuodontopediatra</span></a></div></div>
<div class="rod-l"><span>Family Tree Odontologia · CROSP 024190 · Responsável técnica: Dra. Fernanda Abreu, CROSP 116020</span><a href="${r}politica-de-privacidade/">Política de privacidade</a></div></div></footer>
"@
}

# ---------- dados estruturados ----------
function Schema($x) {
  $url = Url $x.slug
  $g = New-Object System.Collections.ArrayList
  $clinica = { param($u) [ordered]@{ '@type' = 'Dentist'; '@id' = "$BASE$($u.slug)/#clinica"; name = "Family Tree Odontologia - $($u.nome)"; url = (Url $u.slug); telephone = '+55 11 97575-8205'; email = $u.email; image = "${BASE}assets/img/og.jpg"; parentOrganization = @{ '@id' = "${BASE}#org" }; address = [ordered]@{ '@type' = 'PostalAddress'; streetAddress = $u.endereco; addressLocality = 'São Paulo'; addressRegion = 'SP'; addressCountry = 'BR' }; areaServed = 'São Paulo' } }
  [void]$g.Add([ordered]@{ '@type' = 'Organization'; '@id' = "${BASE}#org"; name = 'Family Tree Odontologia'; alternateName = @('Family Tree Odontopediatria', 'Family Tree Studio'); url = $BASE; logo = "${BASE}assets/img/logo.webp"; telephone = '+55 11 97575-8205'; foundingDate = '2020'; founder = @{ '@id' = "${BASE}equipe/fernanda-abreu/#pessoa" }; brand = @(@{ '@type' = 'Brand'; name = 'Family Tree Odontopediatria' }, @{ '@type' = 'Brand'; name = 'Family Tree Studio' }); knowsAbout = @('Odontopediatria', 'Odontologia para adultos', 'Ortodontia', 'Ortopedia funcional dos maxilares', 'Endodontia', 'Frenectomia a laser', 'Atendimento odontológico de crianças com TEA', 'Sedação com óxido nitroso', 'Invisalign'); identifier = [ordered]@{ '@type' = 'PropertyValue'; propertyID = 'CROSP'; value = '024190' }; sameAs = @('https://www.instagram.com/fernandaabreuodontopediatra/', 'https://www.instagram.com/familytreeodontologia/'); department = @($unids | ForEach-Object { @{ '@id' = "$BASE$($_.slug)/#clinica" } }) })
  [void]$g.Add([ordered]@{ '@type' = 'WebSite'; '@id' = "${BASE}#site"; url = $BASE; name = 'Family Tree Odontologia'; inLanguage = 'pt-BR'; publisher = @{ '@id' = "${BASE}#org" } })
  [void]$g.Add([ordered]@{ '@type' = $(if ($x.slug -eq 'sobre-a-family-tree') { 'AboutPage' } else { 'WebPage' }); '@id' = "$url#pagina"; url = $url; name = $x.title; description = $x.desc; inLanguage = 'pt-BR'; isPartOf = @{ '@id' = "${BASE}#site" }; about = @{ '@id' = "${BASE}#org" } })
  if ($x.tipo -eq 'artigo' -and $x.revisado -eq 'sim' -and $x.revisor) { $g[-1].reviewedBy = [ordered]@{ '@type' = 'Person'; name = $P["equipe/$($x.revisor)"].nome; url = (Url "equipe/$($x.revisor)") }; $g[-1].lastReviewed = $hoje }
  if ($x.slug -eq 'sobre-a-family-tree') {
    # Página institucional: fundadora e responsável técnica com os registros profissionais
    $f = $P['equipe/fernanda-abreu']
    [void]$g.Add([ordered]@{ '@type' = 'Person'; '@id' = "${BASE}equipe/fernanda-abreu/#pessoa"; name = 'Fernanda Abreu'; honorificPrefix = 'Dra.'; jobTitle = 'Fundadora e responsável técnica da Family Tree Odontologia; odontopediatra'; url = (Url 'equipe/fernanda-abreu'); image = "${BASE}assets/img/$($f.foto)"; identifier = [ordered]@{ '@type' = 'PropertyValue'; propertyID = 'CROSP'; value = $f.crosp }; alumniOf = @(@{ '@type' = 'CollegeOrUniversity'; name = 'Universidade de São Paulo (USP)' }, @{ '@type' = 'CollegeOrUniversity'; name = 'Queen Mary University of London' }); knowsAbout = @('Odontopediatria', 'Aleitamento materno', 'Laserterapia', 'Frenectomia'); worksFor = @{ '@id' = "${BASE}#org" }; sameAs = @('https://www.instagram.com/fernandaabreuodontopediatra/') })
  }
  if ($x.slug -in 'home', 'unidades', 'contato', 'sobre-a-family-tree') { foreach ($u in $unids) { [void]$g.Add((& $clinica $u)) } }
  if ($x.tipo -eq 'unidade') { [void]$g.Add((& $clinica $x)) }
  if ($x.tipo -eq 'servico') { [void]$g.Add([ordered]@{ '@type' = 'Service'; '@id' = "$url#servico"; name = $x.nome; description = $x.desc; serviceType = $x.nome; url = $url; provider = @{ '@id' = "${BASE}#org" }; areaServed = @{ '@type' = 'City'; name = 'São Paulo' } }) }
  if ($x.tipo -eq 'prof') {
    $pe = [ordered]@{ '@type' = 'Person'; '@id' = "$url#pessoa"; name = $x.nome; jobTitle = 'Cirurgiã(o)-dentista'; description = $x.resumo; url = $url; worksFor = @{ '@id' = "${BASE}#org" }; knowsAbout = @(Lista $x.servicos | ForEach-Object { $P[$_].nome }) }
    if ($x.foto) { $pe.image = "${BASE}assets/img/$($x.foto)" }
    if ($x.crosp) { $pe.identifier = [ordered]@{ '@type' = 'PropertyValue'; propertyID = 'CROSP'; value = $x.crosp } }
    [void]$g.Add($pe)
  }
  if ($x.tipo -eq 'artigo') {
    $au = if ($x.autor) { $P["equipe/$($x.autor)"] }
    $ar = [ordered]@{ '@type' = 'Article'; '@id' = "$url#artigo"; headline = $x.nome; description = $x.desc; image = "${BASE}assets/img/$(($x.img -split '\|')[0])"; datePublished = $(if ($x.publicado) { $x.publicado } else { $hoje }); dateModified = $hoje; inLanguage = 'pt-BR'; articleSection = $x.tema; author = $(if ($au) { [ordered]@{ '@type' = 'Person'; '@id' = "${BASE}$($au.slug)/#pessoa"; name = $au.nome; jobTitle = 'Odontopediatra'; url = (Url $au.slug); worksFor = @{ '@id' = "${BASE}#org" } } } else { @{ '@id' = "${BASE}#org" } }); publisher = @{ '@id' = "${BASE}#org" }; mainEntityOfPage = @{ '@id' = "$url#pagina" } }
    if ($x.palavras) { $ar.keywords = $x.palavras }
    $rf = @(CeRefs $x | Where-Object { $_[1] }); if ($rf.Count) { $ar.citation = @($rf | ForEach-Object { [ordered]@{ '@type' = 'CreativeWork'; name = $_[0]; url = $_[1] } }) }
    [void]$g.Add($ar)
  }
  if ($x.faq.Count) { [void]$g.Add([ordered]@{ '@type' = 'FAQPage'; mainEntity = @($x.faq | ForEach-Object { [ordered]@{ '@type' = 'Question'; name = $_[0]; acceptedAnswer = [ordered]@{ '@type' = 'Answer'; text = ([regex]::Replace($_[1], '\[([^\]]+)\]\([^)]+\)', '$1')) } } }) }) }
  if ($x.slug -ne 'home') { $t = Trilha $x; $n = 0; [void]$g.Add([ordered]@{ '@type' = 'BreadcrumbList'; itemListElement = @($t | ForEach-Object { $n++; [ordered]@{ '@type' = 'ListItem'; position = $n; name = $_[0]; item = (Url $_[1]) } }) }) }
  ConvertTo-Json ([ordered]@{ '@context' = 'https://schema.org'; '@graph' = $g }) -Depth 12 -Compress
}

# ---------- corpo por tipo ----------
function Corpo($x, $r) {
  $i = "$($x.img)" -split '\|'
  switch ($x.tipo) {
    'servico' {
      # Faixa com 3 destaques ("pontos: Título|Texto; Título|Texto; Título|Texto"), logo abaixo do topo
      $pts = ''
      if ($x.pontos) {
        $k = 0
        $pts = "<section class='pontos-sec'><div class='wrap'><ul class='pontos'>" + ((($x.pontos -split ';') | ForEach-Object { $a = $_.Trim() -split '\|', 2; $k++; "<li style='--k:$k'><span class='pt-n' aria-hidden='true'>0$k</span><strong>$(Esc $a[0].Trim())</strong><span>$(Esc $a[1].Trim())</span></li>" }) -join '') + "</ul></div></section>"
      }
      # Layout próprio: o texto da página é HTML (blocos como os da página de odontopediatria)
      # "topo: proprio": a página desenha o próprio herói (use {{migas}} e um h1 dentro de <section class="heroi">)
      if ($x.topo -eq 'proprio') { return (Html-Livre $x $r) }
      if ($x.corpo -match '^\s*<') { return "$(Topo $x $r $x.h1 $x.lead $i[0] $i[1] ($x.botao -ne 'nao'))$pts$(Html-Livre $x $r)" }
      "$(Topo $x $r $x.h1 $x.lead $i[0] $i[1])$pts<section class='sec'><div class='wrap corpo'><article class='prosa'>$(Texto-Html $x.corpo $r)</article>$(Lado $r $x)</div></section>" +
      "<section class='sec sec-neve'><div class='wrap'><div class='cab'><h2>Perguntas frequentes</h2></div>$(FaqHtml $x.faq)</div></section>" +
      "<section class='sec'><div class='wrap'><div class='cab'><h2>Cuidados relacionados</h2></div><div class='grade'>$((Lista $x.rel | ForEach-Object { Card $_ $r }) -join '')</div><div style='margin-top:40px'>$(Particular $r)</div></div></section>"
    }
    'unidade' {
      # "topo: proprio": a unidade desenha a página inteira em HTML (como as páginas de serviço)
      if ($x.topo -eq 'proprio') { return (Html-Livre $x $r) }
      $dados ="<aside class='lado'><div class='caixa'><h3>Unidade $(Esc $x.nome)</h3><dl class='dados'><div><dt>Endereço</dt><dd>$(Esc $x.endereco), $(Esc $x.bairro), São Paulo/SP</dd></div><div><dt>WhatsApp e telefone</dt><dd>(11) 97575-8205</dd></div><div><dt>E-mail</dt><dd style='overflow-wrap:anywhere'>$(Esc $x.email)</dd></div></dl>$(Btn 'Quero agendar' $x.wa 'btn-p' 'lateral' $x.nome)</div></aside>"
      "$(Topo $x $r $x.h1 $x.lead $i[0] $i[1])<section class='sec'><div class='wrap corpo'><article class='prosa'>$(Texto-Html $x.corpo $r)</article>$dados</div></section><section class='sec sec-menta'><div class='wrap'><div class='cab'><h2>Como chegar</h2></div><div class='unid'><div class='mapa'><button type='button' class='chip' data-mapa='$(Esc $x.mapa)' data-titulo='unidade $(Esc $x.nome)'>Ver no mapa</button></div></div></div></section><section class='sec'><div class='wrap'><div class='cab'><h2>Perguntas frequentes</h2></div>$(FaqHtml $x.faq)<div style='margin-top:40px'>$(Particular $r)</div></div></section>"
    }
    'prof' {
      $sv = (Lista $x.servicos | ForEach-Object { Card $_ $r }) -join ''
      $pd = if ($x.crosp) { '' } else { '<!-- Perfil sem CROSP: a página fica fora do Google até o número ser cadastrado. -->' }
      $fm = if ($x.corpo) { "<div class='prosa'><h2>Formação e atuação</h2>$(Texto-Html $x.corpo $r)</div>" } else { '' }
      $x.wa = "Olá! Gostaria de agendar uma consulta com $($x.nome)."
      "<section class='heroi'><div class='wrap ficha' style='padding-block:clamp(32px,4vw,64px)'><div class='ft'>$(FotoProf $x $r)</div><div class='heroi-tx'>$(Migas $x $r)<h1>$(Esc $x.nome)</h1><p class='lead'><strong>$(Esc $x.area)</strong><br>$(Cro $x)</p><p>$(Esc $x.resumo)</p>$pd$fm<div class='acoes'>$(Btn "Agendar com $($x.nome)" $x.wa '' 'perfil')</div><p class='reg'>A unidade de atendimento depende da agenda. Consulte pelo WhatsApp.</p></div></div></section><section class='sec'><div class='wrap'><div class='cab'><h2>Áreas de atuação</h2></div><div class='grade'>$sv</div></div></section>"
    }
    'artigo' {
      # "topo: proprio": o artigo desenha a página inteira em HTML; senão, layout editorial comum (ce-)
      if ($x.topo -eq 'proprio') { return (Html-Livre $x $r) }
      return (ArtEditorial $x $r)
    }
    default { Html-Livre $x $r }
  }
}
# Páginas montadas em HTML (tipo html, ou serviço cujo texto começa com "<"): resolve os marcadores {{...}}
function Html-Livre($x, $r) {
  & {
    & {
      $h = $x.corpo
      $h = [regex]::Replace($h, '\{\{topo:([^}]+)\}\}', { param($m) $a = $m.Groups[1].Value -split '\|'; Topo $x $r $a[0] $a[1] $a[2] $a[3] ($a[4] -ne 'sem-botao') })
      $h = [regex]::Replace($h, '\{\{btn:([^}]+)\}\}', { param($m) Btn $m.Groups[1].Value $x.wa })
      $h = $h.Replace('{{migas}}', (Migas $x $r))
      $h = [regex]::Replace($h, '\{\{grade:([^}]+)\}\}', { param($m) (Lista $m.Groups[1].Value | ForEach-Object { Card $_ $r }) -join '' })
      $h = [regex]::Replace($h, '\{\{pilar:([^}]+)\}\}', { param($m) Pilar $m.Groups[1].Value $r })
      $h = [regex]::Replace($h, '\{\{destaques:([^}]+)\}\}', { param($m) (Lista $m.Groups[1].Value | ForEach-Object { Destaque $_ $r }) -join '' })
      $h = [regex]::Replace($h, '\{\{equipe:([^}]+)\}\}', { param($m) $l = if ($m.Groups[1].Value -eq '*') { $profs | ForEach-Object { $_.slug -replace '^equipe/', '' } } else { Lista $m.Groups[1].Value }; ($l | ForEach-Object { ProfCard $_ $r }) -join '' })
      $h = [regex]::Replace($h, '\{\{avaliacoes:([^}]+)\}\}', { param($m) Avaliacoes $m.Groups[1].Value })
      $h = [regex]::Replace($h, '\{\{artigos:(\d+)\}\}', { param($m) ($arts | Select-Object -First ([int]$m.Groups[1].Value) | ForEach-Object { ArtCard $_.slug $r }) -join '' })
      $h = [regex]::Replace($h, '\{\{figs:([^}]+)\}\}', { param($m) ($m.Groups[1].Value -split ';' | ForEach-Object { $a = $_ -split '\|'; "<figure>$(Img $a[0] $a[1] $r)<figcaption>$(Esc $a[1])</figcaption></figure>" }) -join '' })
      $gal = @('recepcao-balcao.webp|Recepção', 'recepcao-sofa.webp|Sofá e balões da recepção', 'casinha-infantil.webp|Casinha infantil', 'videogame-casinha.webp|Videogame', 'consultorio-arvore.webp|Consultório da árvore', 'consultorio-safari.webp|Consultório safári', 'espaco-ludico-arvore.webp|Espaço lúdico', 'sala-amamentacao.webp|Sala de amamentação', 'brinquedos-dentista.webp|Brincar de dentista') | ForEach-Object { $a = $_ -split '\|'; "<button type='button' data-leg='$($a[1])'>$(Img $a[0] $a[1] $r)<span>$($a[1])</span></button>" }
      $dep = $AVS
      $ab = ''; $pn = ''; for ($k = 0; $k -lt $FASES.Count; $k++) { $f = $FASES[$k]; $s = if ($k -eq 3) { 'true' } else { 'false' }
        $ab += "<button class='fase' role='tab' id='aba$k' aria-controls='fase$k' aria-selected='$s' tabindex='$(if($k -eq 3){0}else{-1})'><i>$IPESSOA</i>$($f[0])</button>"
        $pn += "<div class='fase-p' role='tabpanel' id='fase$k' aria-labelledby='aba$k' $(if($k -ne 3){'hidden'})>$(if ($f[1] -like '*.jpg') { FaseArte $f[1] $f[7] $r $k } else { Img $f[1] $f[7] $r "loading='lazy'" })<div><p class='fase-k'>$($f[0])</p><h3 style='font-size:1.5rem'>$($f[2])</h3><p>$($f[3])</p><ul>$(($f[4] | ForEach-Object { "<li>$_</li>" }) -join '')</ul><p><a class='liga' href='$r$($f[5])/'>$($f[6])</a></p></div></div>" }
      $todas = ($servicos | Where-Object { $_.faq.Count } | ForEach-Object { "<div data-grupo style='margin-top:48px'><div class='cab' style='margin-bottom:20px'><h2><a href='$r$($_.slug)/' style='color:inherit;text-decoration:none'>$(Esc $_.nome)</a></h2></div>$(FaqHtml $_.faq)</div>" }) -join ''
      $h.Replace('{{galeria}}', "<div class='gal'>$($gal -join '')</div>").Replace('{{depoimentos}}', ($dep -join '')).Replace('{{fases-abas}}', $ab).Replace('{{fases-paineis}}', $pn).Replace('{{unidades}}', (Unidades $r)).Replace('{{particular}}', (Particular $r)).Replace('{{lado}}', (Lado $r $x)).Replace('{{faqtodas}}', $todas).Replace('{{faq}}', (FaqHtml $x.faq)).Replace('{{ico-wa}}', $IWA).Replace('{{ico-seta}}', $ISETA).Replace('{{r}}', $r)
    }
  }
}

# ---------- páginas ----------
$mapa = @()
foreach ($x in $P.Values) {
  $prof = if ($x.slug -in 'home', '404') { 0 } else { ($x.slug -split '/').Count }
  $r = '../' * $prof; if ($x.slug -eq '404') { $r = $RAIZ404 }
  if ($x.tipo -eq 'prof') { $x.title = "$($x.nome) | $($x.area) | Family Tree"; $x.desc = "$($x.nome), $($x.area.ToLower()), na Family Tree Odontologia em São Paulo. Conheça a formação e as áreas de atuação." }
  if ($x.tipo -eq 'artigo') { $x.title = "$($x.title) | Family Tree" }
  elseif ($x.tipo -eq 'servico' -and $x.title -notmatch 'Family Tree') { $x.title = "$($x.title) | Family Tree" }
  # fora do índice: perfis sem CRO, artigos sem revisão, política em minuta e 404
  $noindex = ($x.tipo -eq 'prof' -and -not $x.crosp) -or ($x.tipo -eq 'artigo' -and $x.revisado -ne 'sim') -or $x.slug -in '404', 'politica-de-privacidade' -or $PREVIA
  $corpo = Corpo $x $r
  $canon = Url $x.slug
  $final = if ($x.slug -in 'contato', 'politica-de-privacidade' -or $x.final -eq 'nao' -or $x.tipo -eq 'artigo') { '' } else { if ($x.marca -eq 'studio') { "<section class='final'><div class='wrap'><h2>Vamos conversar sobre o seu tratamento?</h2><p>Conte o que vocês precisam. Indicamos o profissional, a unidade e o melhor horário.</p>$(Btn 'Quero agendar' $x.wa '' 'final')</div></section>" } else { "<section class='final'><div class='wrap'><h2>O cuidado com o sorriso da sua família começa aqui.</h2><p>Conheça uma odontologia que une especialização, acolhimento e atenção a cada detalhe. Nossa equipe está pronta para receber sua família.</p>$(Btn 'Agende sua consulta' $x.wa '' 'final')<p class='final-un'><a href='${r}odontopediatra-faria-lima/'>Faria Lima</a><span aria-hidden='true'>•</span><a href='${r}odontopediatra-vila-clementino/'>Vila Clementino</a></p><p class='final-obs'>Atendimento particular · Nota fiscal para reembolso</p></div></section>" } }
  $html = @"
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>$(Esc $x.title)</title>
$(if ($GTM) { $GTMHEAD.Replace('GTM-ID', $GTM) })
<meta name="description" content="$(Esc $x.desc)">
$(if($noindex){'<meta name="robots" content="noindex, follow">'}else{"<link rel='canonical' href='$canon'>"})
<meta property="og:type" content="$(if($x.tipo -eq 'artigo'){'article'}else{'website'})">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Family Tree Odontologia">
<meta property="og:title" content="$(Esc $x.title)">
<meta property="og:description" content="$(Esc $x.desc)">
<meta property="og:url" content="$canon">
<meta property="og:image" content="${BASE}assets/img/$(if($x.tipo -eq 'artigo' -and $x.img -notmatch '\.svg'){($x.img -split '\|')[0]}else{'og.jpg'})">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="$(if($x.marca -eq 'studio'){'#69515B'}else{'#5C3D67'})">
<link rel="icon" href="${r}assets/img/icone.webp" type="image/webp">
<link rel="preload" href="${r}assets/fonts/sora.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/css/style.css?v=$VCSS">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">$(Schema $x)</script>
</head>
<body class="$(if($x.slug -ne 'home'){'int'}) $(if($x.marca -eq 'studio'){'studio'})" data-root="$r" data-slug="$($x.slug)" data-marca="$($x.marca)" data-gtm="$GTM">
<a class="pula" href="#conteudo">Ir para o conteúdo</a>
<header class="topo"><div class="wrap topo-in"><a class="logo" href="$(if($r){$r}else{'./'})">$(if($x.marca -eq 'studio'){"<img src='${r}assets/img/logo-studio.webp' width='274' height='87' alt='Family Tree Studio'>"}else{"<img src='${r}assets/img/logo.webp' width='264' height='87' alt='Family Tree Odontologia'>"})</a>
$(Menu $r $x)
$(Btn $(if ($x.chamada) { $x.chamada } else { 'Quero agendar' }) $x.wa 'btn-p' 'cabecalho')
<button class="hamb" aria-label="Abrir menu" aria-controls="menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></header>
<main id="conteudo">
$corpo
$final
</main>
$(Rodape $r)
<a class="fixo" href="$(WaUrl $x.wa)" target="_blank" rel="noopener" data-local="fixo" data-unidade="$(if($x.tipo -eq 'unidade'){$x.nome})"><b>$IWA</b>$(if ($x.chamada) { $x.chamada } else { 'Quero agendar' })</a>
$(if($corpo -match 'class=.gal'){'<dialog class="luz" aria-label="Imagem ampliada"><button aria-label="Fechar">&times;</button><img src="data:," alt=""><p></p></dialog>'})
<script src="${r}assets/js/main.js?v=$VJS" defer></script>
</body>
</html>
"@
  if ($html -match '\{\{[^}]+\}\}') { throw "Marcador não resolvido em $($x.slug): $($Matches[0])" }
  $dir = if ($x.slug -in 'home', '404') { $OUT } else { Join-Path $OUT ($x.slug -replace '/', '\') }
  New-Item -ItemType Directory -Force $dir | Out-Null
  $html = MarcaWa $html
  [IO.File]::WriteAllText((Join-Path $dir $(if ($x.slug -eq '404') { '404.html' } else { 'index.html' })), $html, $utf8)
  if (-not $noindex -or $PREVIA) { $mapa += "<url><loc>$canon</loc><lastmod>$hoje</lastmod></url>" }
}

# ---------- arquivos técnicos ----------
[IO.File]::WriteAllText((Join-Path $OUT 'sitemap.xml'), "<?xml version='1.0' encoding='UTF-8'?>`n<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>`n$($mapa -join "`n")`n</urlset>`n", $utf8)
$bots = 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended'
[IO.File]::WriteAllText((Join-Path $OUT 'robots.txt'), (($bots | ForEach-Object { "User-agent: $_`nAllow: /`n" }) -join "`n") + "`nUser-agent: *`nAllow: /`n`nSitemap: ${BASE}sitemap.xml`n", $utf8)
$ll = "# Family Tree Odontologia`n`n> Clínica odontológica particular em São Paulo, especializada em odontopediatria (Family Tree Odontopediatria) e com atendimento para adultos (Family Tree Studio). Unidades: Av. Brigadeiro Faria Lima, 1572, conj. 1619, e Rua Pedro de Toledo, 980, conj. 124 (Vila Clementino). WhatsApp (11) 97575-8205. Não atende convênios; emite nota fiscal para reembolso.`n`n## Serviços`n" + (($servicos | ForEach-Object { "- [$($_.nome)]($(Url $_.slug)): $($_.resumo)" }) -join "`n") + "`n`n## Equipe`n" + (($profs | Where-Object { $_.crosp } | ForEach-Object { "- [$($_.nome)]($(Url $_.slug)), CROSP $($_.crosp): $($_.area)" }) -join "`n") + "`n"
[IO.File]::WriteAllText((Join-Path $OUT 'llms.txt'), $ll, $utf8)
$red = [ordered]@{ 'unidade-vila-clementino' = 'odontopediatra-vila-clementino'; 'equipe/bruno-klouczek' = 'equipe/bruno-carrocini'; 'sedacao-infantil' = 'odontopediatria/sedacao-odontologica'; 'sedacao-odontologica' = 'odontopediatria/sedacao-odontologica'; 'sedacao' = 'odontopediatria/sedacao-odontologica'; 'nascimento-dos-primeiros-dentes' = 'odontopediatria/nascimento-primeiros-dentes'; 'odontologia-para-bebes' = 'odontopediatria/primeira-consulta-bebe'; 'primeira-consulta' = 'odontopediatria/primeira-consulta'; 'primeira-consulta-infantil' = 'odontopediatria/primeira-consulta'; 'frenectomia' = 'odontopediatria/frenectomia-a-laser'; 'frenectomia-lingual' = 'odontopediatria/frenectomia-a-laser'; 'frenectomia-a-laser' = 'odontopediatria/frenectomia-a-laser'; 'ortodontia' = 'odontopediatria/ortodontia-infantil'; 'ortodontia-infantil' = 'odontopediatria/ortodontia-infantil'; 'ortopedia-funcional-dos-maxilares' = 'odontopediatria/ortopedia-funcional-dos-maxilares'; 'pre-natal' = 'odontopediatria/pre-natal-odontologico'; 'pre-natal-odontologico' = 'odontopediatria/pre-natal-odontologico'; 'avaliacao-freio-lingual' = 'odontopediatria/avaliacao-lingua-presa'; 'avaliacao-lingua-presa' = 'odontopediatria/avaliacao-lingua-presa'; 'amamentacao' = 'consultoria-de-amamentacao'; 'estetica-e-saude-bucal-adolescentes' = 'odontopediatria/estetica-dentaria-infantil'; 'traumatismo-dentario-infantil' = 'odontopediatria/traumatismo-dentario'; 'traumatismo-dentario' = 'odontopediatria/traumatismo-dentario'; 'canal-em-dente-de-leite' = 'odontopediatria/tratamento-de-canal-infantil'; 'tratamento-de-canal-infantil' = 'odontopediatria/tratamento-de-canal-infantil'; 'canal-infantil' = 'odontopediatria/tratamento-de-canal-infantil'; 'tratamento-de-caries-infantil' = 'odontopediatria/tratamento-de-caries'; 'tratamento-de-caries' = 'odontopediatria/tratamento-de-caries'; 'dentista-infantil-com-medo' = 'odontopediatria/adaptacao-e-medo-de-dentista'; 'adaptacao-e-medo-de-dentista' = 'odontopediatria/adaptacao-e-medo-de-dentista'; 'medo-de-dentista' = 'odontopediatria/adaptacao-e-medo-de-dentista';'dentista-para-autismo' = 'odontopediatria/atendimento-autismo-tea'; 'atendimento-autismo-tea' = 'odontopediatria/atendimento-autismo-tea'; 'autismo' = 'odontopediatria/atendimento-autismo-tea'; 'adultos' = 'family-tree-studio'; 'sobre' = 'sobre-a-family-tree'; 'sobre-nos' = 'sobre-a-family-tree'; 'estrutura' = 'tecnologia-e-inovacao'; 'estrutura-e-espaco' = 'tecnologia-e-inovacao'; 'tecnologia' = 'tecnologia-e-inovacao'; 'importancia-saude-buc' = 'prevencao-e-limpeza-infantil'; 'a-importancia-da-primeira-visita-ao-dentista-para-criancas' = 'blog/quando-levar-o-bebe-ao-dentista'; 'hello-world' = 'blog'; 'ebook' = 'e-book' }
[IO.File]::WriteAllText((Join-Path $OUT '.htaccess'), "# Para hospedagem Apache. Ative somente na publicação.`nRewriteEngine On`nRewriteCond %{HTTPS} off`nRewriteCond %{HTTP:X-Forwarded-Proto} !https`nRewriteRule ^ $($BASE.TrimEnd('/'))%{REQUEST_URI} [L,R=301]`nRewriteCond %{HTTP_HOST} ^www\. [NC]`nRewriteRule ^ $($BASE.TrimEnd('/'))%{REQUEST_URI} [L,R=301]`nRewriteRule ^(tag|category|author)/ /blog/ [L,R=301]`n" + (($red.Keys | ForEach-Object { "RewriteRule ^$_/?$ /$($red[$_])/ [L,R=301]" }) -join "`n") + "`nErrorDocument 404 /404.html`nAddType image/webp .webp`nAddType font/woff2 .woff2`n<IfModule mod_expires.c>`nExpiresActive On`nExpiresByType image/webp 'access plus 1 year'`nExpiresByType font/woff2 'access plus 1 year'`nExpiresByType text/css 'access plus 1 week'`nExpiresByType text/javascript 'access plus 1 week'`n</IfModule>`n<IfModule mod_deflate.c>`nAddOutputFilterByType DEFLATE text/html text/css text/javascript application/xml`n</IfModule>`n", $utf8)
"OK: $($P.Count) páginas, $($mapa.Count) no sitemap"
