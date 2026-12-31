# Run after adding or removing photos or songs: .\update-list.ps1
$list = @{}
foreach ($d in 'photos','songs') { $list[$d] = @(Get-ChildItem $d -File | Where-Object Name -ne '.gitkeep' | ForEach-Object Name) }
[IO.File]::WriteAllText("$PWD\files.json", ($list | ConvertTo-Json))
