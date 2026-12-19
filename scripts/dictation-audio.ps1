# Run on Windows with PowerShell, System.Speech, FFmpeg and FFprobe.
# pwsh -File scripts/dictation-audio.ps1 [-VerifyOnly] [-LessonId 1,2]
param([switch] $VerifyOnly, [int[]] $LessonId)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$data = Get-Content -LiteralPath (Join-Path $root 'dictation-data.json') -Raw -Encoding utf8 | ConvertFrom-Json
$output = Join-Path $root 'public/dictation'
$ffprobe = (Get-Command ffprobe.exe).Source
$ffmpeg = (Get-Command ffmpeg.exe).Source
$speech = $null
$durations = [Collections.Generic.List[double]]::new()
$bytes = 0
$temp = Join-Path $PSScriptRoot ("speech-" + [guid]::NewGuid().ToString('N') + '.wav')
try {
    if (!$VerifyOnly) {
        Add-Type -AssemblyName System.Speech
        $speech = [System.Speech.Synthesis.SpeechSynthesizer]::new()
        $installed = $speech.GetInstalledVoices() | Where-Object {
            $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*'
        } | ForEach-Object { $_.VoiceInfo.Name }
        $voices = @('Microsoft Zira Desktop', 'Microsoft David Desktop', 'Microsoft Mark' |
            Where-Object { $installed -contains $_ })
        if (!$voices.Count) { $voices = @($installed) }
        if (!$voices.Count) { throw 'Install an English Windows speech voice first.' }
    }
    foreach ($lesson in $data) {
        $id = [int]$lesson.id
        if ($LessonId -and $id -notin $LessonId) { continue }
        $folder = Join-Path $output "$id"
        if (!$VerifyOnly) { [IO.Directory]::CreateDirectory($folder) | Out-Null }
        for ($i = 0; $i -lt $lesson.lines.Count; $i++) {
            $line = $lesson.lines[$i]
            $file = Join-Path $folder "$i.mp3"
            if (!$VerifyOnly) {
                $text = if ($line[2]) { $line[2] } else { $line[0] }
                if ([string]::IsNullOrWhiteSpace($text)) { throw "No spoken text for $id/$i" }
                $speaker = $id - 1
                if ($lesson.category -eq 'english-conversations') { $speaker = $i % 2 }
                $speech.SelectVoice($voices[$speaker % $voices.Count])
                $speech.Rate = if ($lesson.level -in 'A1','A2') { -1 } else { 0 }
                $speech.SetOutputToWaveFile($temp)
                $speech.Speak($text)
                $speech.SetOutputToNull()
                # Preserve a little silence to make initial and final consonants audible.
                & $ffmpeg -nostdin -v error -y -i $temp -af 'adelay=100,apad=pad_dur=0.15' -ac 1 -ar 24000 -c:a libmp3lame -b:a 64k $file
                if ($LASTEXITCODE) { throw "Encoding failed: $file" }
            }
            $probe = & $ffprobe -v error -show_entries 'format=duration,size:stream=codec_name' -of json $file | ConvertFrom-Json
            if ($LASTEXITCODE -or $probe.streams[0].codec_name -ne 'mp3' -or [double]$probe.format.duration -lt 0.35 -or [long]$probe.format.size -lt 2000) {
                throw "Missing or invalid audio: $file"
            }
            $durations.Add([double]$probe.format.duration)
            $bytes += [long]$probe.format.size
        }
    }
    if (!$durations.Count) { throw 'No audio was checked.' }
    $stats = $durations | Measure-Object -Minimum -Maximum -Sum
    "Verified {0} MP3 clips, {1:N2} to {2:N2} seconds, {3:N1} seconds total, {4:N2} MiB" -f $stats.Count, $stats.Minimum, $stats.Maximum, $stats.Sum, ($bytes / 1MB)
} finally {
    if ($speech) { $speech.Dispose() }
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
}
