# Compile the existing launcher vector into native Windows icon sizes.
Add-Type -AssemblyName WindowsBase,PresentationCore
$ns = 'http://schemas.android.com/apk/res/android'
$vector = [xml](Get-Content 'app/src/main/res/drawable/ic_launcher.xml' -Raw)
$visual = [Windows.Media.DrawingVisual]::new()
$ctx = $visual.RenderOpen()
foreach ($element in $vector.vector.path) {
    $color = [Windows.Media.ColorConverter]::ConvertFromString($element.GetAttribute('fillColor',$ns))
    $brush = [Windows.Media.SolidColorBrush]::new($color)
    $shape = [Windows.Media.Geometry]::Parse($element.GetAttribute('pathData',$ns))
    $ctx.DrawGeometry($brush,$null,$shape)
}
$ctx.Close()
$sizes = @(16,24,32,48,64,128,256)
$data = @()
$icon = [IO.BinaryWriter]::new([IO.File]::Create($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath('build/appo.ico')))
try {
    $icon.Write([uint16]0)
    $icon.Write([uint16]1)
    $icon.Write([uint16]$sizes.Count)
    $offset = 6 + 16 * $sizes.Count
    foreach ($side in $sizes) {
        $dpi = 96.0 * $side / 108.0
        $bitmap = [Windows.Media.Imaging.RenderTargetBitmap]::new($side,$side,$dpi,$dpi,[Windows.Media.PixelFormats]::Pbgra32)
        $bitmap.Render($visual)
        $encoder = [Windows.Media.Imaging.PngBitmapEncoder]::new()
        $encoder.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
        $stream = [IO.MemoryStream]::new()
        $encoder.Save($stream)
        $chunk = $stream.ToArray()
        $stream.Dispose()
        $icon.Write([byte]($side % 256))
        $icon.Write([byte]($side % 256))
        $icon.Write([uint16]0)
        $icon.Write([uint16]1)
        $icon.Write([uint16]32)
        $icon.Write([uint32]$chunk.Length)
        $icon.Write([uint32]$offset)
        $offset += $chunk.Length
        $data += ,$chunk
    }
    foreach ($chunk in $data) { $icon.Write([byte[]]$chunk) }
} finally {
    $icon.Dispose()
}
