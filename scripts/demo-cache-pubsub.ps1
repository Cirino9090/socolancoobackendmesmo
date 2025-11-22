Param(
  [int]$ProductId = 123,
  [string]$AuthToken = ""
)

$apiBase = "http://localhost"
$ttlSeconds = 300

function Invoke-Api($Method, $Url, $Body = $null) {
  $headers = @{}
  if ($AuthToken -ne "") { $headers["Authorization"] = $AuthToken }
  try {
    if ($Body -ne $null) {
      return Invoke-RestMethod -Method $Method -Uri $Url -Headers $headers -ContentType "application/json" -Body ($Body | ConvertTo-Json -Depth 5)
    } else {
      return Invoke-RestMethod -Method $Method -Uri $Url -Headers $headers
    }
  } catch {
    Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Yellow
    return $null
  }
}

Write-Host "1) GET lista de usuários (esperado: MISS)" -ForegroundColor Cyan
$url = "$apiBase/users"
$response1 = Invoke-Api -Method GET -Url $url
Write-Host "Resposta (1):" -ForegroundColor Green
$response1 | ConvertTo-Json -Depth 5 | Write-Host

Start-Sleep -Seconds 1
Write-Host "2) GET lista de usuários (esperado: HIT)" -ForegroundColor Cyan
$response2 = Invoke-Api -Method GET -Url $url
Write-Host "Resposta (2):" -ForegroundColor Green
$response2 | ConvertTo-Json -Depth 5 | Write-Host

Start-Sleep -Seconds 1
Write-Host "3) POST criar usuário (invalida cache + publica evento)" -ForegroundColor Cyan
$body = @{ nome = "script-usuario"; email = "script+demo@example.com"; senha = "senha123"; cpf = "00000000000" }
$post = Invoke-Api -Method POST -Url "$apiBase/users" -Body $body
Write-Host "POST resposta:" -ForegroundColor Green
$post | ConvertTo-Json -Depth 5 | Write-Host

Write-Host "Aguarde 2 segundos para processamento..." -ForegroundColor Cyan
Start-Sleep -Seconds 2

Write-Host "4) GET lista de usuários (após invalidação — esperado: MISS e nova lista)" -ForegroundColor Cyan
$response3 = Invoke-Api -Method GET -Url $url
Write-Host "Resposta (3):" -ForegroundColor Green
$response3 | ConvertTo-Json -Depth 5 | Write-Host

Write-Host "\nAgora observe os logs dos serviços (user-service e media-service) para ver eventos publicados/recebidos. Use em outro terminal:" -ForegroundColor Magenta
Write-Host "docker compose logs -f user-service media-service" -ForegroundColor White

Write-Host "\nOpcional: aguardar TTL ($ttlSeconds s) e fazer GET novamente para observar MISS pós-expiração." -ForegroundColor Magenta
Write-Host "Aguardar TTL agora? (S/N)" -NoNewline
$choice = Read-Host
if ($choice -match '^[sS]') {
  Write-Host "Aguardando $ttlSeconds segundos..." -ForegroundColor Cyan
  Start-Sleep -Seconds $ttlSeconds
  Write-Host "GET após TTL (esperado: MISS)" -ForegroundColor Cyan
  $response4 = Invoke-Api -Method GET -Url $url
  $response4 | ConvertTo-Json -Depth 5 | Write-Host
}

Write-Host "Demo finalizado." -ForegroundColor Green
