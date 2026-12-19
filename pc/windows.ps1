$ErrorActionPreference = 'Stop'
$bundle = (Resolve-Path 'build/PC').Path
$nuget = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
Invoke-WebRequest -UseBasicParsing -Uri $nuget -OutFile 'build/webview.zip'
Expand-Archive -Force 'build/webview.zip' 'build/webview'
Copy-Item 'build/webview/lib/net462/Microsoft.Web.WebView2.Core.dll','build/webview/lib/net462/Microsoft.Web.WebView2.WinForms.dll','build/webview/runtimes/win-x64/native/WebView2Loader.dll' $bundle
Get-ChildItem 'build/webview' -File | Where-Object { $_.Name -match 'LICENSE|NOTICE' } | Copy-Item -Destination $bundle
$exe = "$bundle\Appo-Kigali-Rush-10-PC.exe"
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& "$PSScriptRoot\icon.ps1"
& $csc /nologo /target:winexe /win32icon:build/appo.ico /optimize+ /platform:x64 "/out:$exe" /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll "/r:$bundle\Microsoft.Web.WebView2.Core.dll" "/r:$bundle\Microsoft.Web.WebView2.WinForms.dll" "$PSScriptRoot\Player.cs"
if ($LASTEXITCODE -ne 0) { throw 'Could not compile the Windows player' }
$process = Start-Process $exe -ArgumentList '--check' -PassThru
if (!$process.WaitForExit(90000)) { $process.Kill(); throw 'PC startup timed out' }
Get-Content 'build/windows-check.log' -ErrorAction SilentlyContinue
if ($process.ExitCode -ne 0) { throw "Windows test failed ($($process.ExitCode))" }
