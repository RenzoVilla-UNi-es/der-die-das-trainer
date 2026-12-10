param([Parameter(Mandatory=$true)][string]$SourcePath,[Parameter(Mandatory=$true)][string]$DestinationPath)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$destination = [IO.Path]::GetFullPath($DestinationPath)
[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination)) | Out-Null
$source = [Drawing.Image]::FromFile([IO.Path]::GetFullPath($SourcePath))
try {
    $scale = [Math]::Min(1.0,512.0/[Math]::Max($source.Width,$source.Height))
    $bitmap = New-Object Drawing.Bitmap([int]($source.Width*$scale),[int]($source.Height*$scale))
    try {
        $graphics = [Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.Clear([Drawing.Color]::White)
            $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.DrawImage($source,0,0,$bitmap.Width,$bitmap.Height)
        } finally { $graphics.Dispose() }
        $encoder = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
        $parameters = New-Object Drawing.Imaging.EncoderParameters(1)
        try {
            $parameters.Param[0] = New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality,[long]84)
            $bitmap.Save($destination,$encoder,$parameters)
        } finally { $parameters.Dispose() }
    } finally { $bitmap.Dispose() }
} finally { $source.Dispose() }
