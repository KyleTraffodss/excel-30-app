param(
  [Parameter(Mandatory = $true)][string]$Buku,
  [Parameter(Mandatory = $true)][string]$Simpan
)
$ErrorActionPreference = 'Stop'
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $wb = $excel.Workbooks.Open((Resolve-Path -LiteralPath $Buku).Path, 0, $true)
  $excel.CalculateFull()
  $nama = @(); foreach ($ws in $wb.Worksheets) { $nama += $ws.Name }
  if ($nama.Count -ne 8) { throw "Jumlah lembar $($nama.Count), seharusnya 8." }
  $t = $wb.Worksheets.Item('transaksi'); $j = $wb.Worksheets.Item('Jawaban')
  if ($t.Range('A1').Value2 -ne 'id') { throw "Kepala transaksi salah: $($t.Range('A1').Value2)" }
  $j.Range('B11').Formula = '=SUM(transaksi!E2:E200)'
  $excel.CalculateFull()
  $hasil = $j.Range('B11').Value2
  if ($hasil -le 0) { throw "Rumus lintas lembar menghasilkan $hasil." }
  $tujuan = [System.IO.Path]::GetFullPath($Simpan)
  if (Test-Path -LiteralPath $tujuan) { Remove-Item -LiteralPath $tujuan -Force }
  $wb.SaveAs($tujuan, 51); $wb.Close($false)
  Write-Output "EXCEL_UJIAN_OK versi=$($excel.Version) lembar=$($nama -join ',') sumQty=$hasil"
} finally {
  $excel.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($excel); [GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
