param(
  [Parameter(Mandatory = $true)][string]$Buku,
  [string]$Simpan
)
$ErrorActionPreference = 'Stop'
function Periksa([string]$nama, $dapat, $harap) {
  if ("$dapat" -ne "$harap") { throw "Nilai $nama = '$dapat', seharusnya '$harap'." }
}
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $path = (Resolve-Path -LiteralPath $Buku).Path
  $wb = $excel.Workbooks.Open($path, 0, $true)
  $excel.CalculateFull()
  $ws = $wb.Worksheets.Item(1)
  Periksa 'A1' $ws.Range('A1').Value2 10
  Periksa 'A2' $ws.Range('A2').Value2 20
  Periksa 'A3' $ws.Range('A3').Value2 30
  Periksa 'rumus A3' $ws.Range('A3').Formula '=SUM(A1:A2)'
  Periksa 'B1' $ws.Range('B1').Value2 20
  Periksa 'rumus B1' $ws.Range('B1').Formula '=A1*2'
  Periksa 'B2' $ws.Range('B2').Value2 'kecil'
  $ws.Range('A1').Value2 = 15
  $excel.CalculateFull()
  Periksa 'A3 setelah A1=15' $ws.Range('A3').Value2 35
  Periksa 'B1 setelah A1=15' $ws.Range('B1').Value2 30
  Periksa 'B2 setelah A1=15' $ws.Range('B2').Value2 'besar'
  Write-Output "EXCEL_OK versi=$($excel.Version) lembar=$($ws.Name) A3=$($ws.Range('A3').Value2) B1=$($ws.Range('B1').Value2) B2=$($ws.Range('B2').Value2)"
  if ($Simpan) {
    $tujuan = [System.IO.Path]::GetFullPath($Simpan)
    if (Test-Path -LiteralPath $tujuan) { Remove-Item -LiteralPath $tujuan -Force }
    $wb.SaveAs($tujuan, 51)
    Write-Output "EXCEL_SAVED $tujuan"
  }
  $wb.Close($false)
} finally {
  $excel.Quit()
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($excel)
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}
