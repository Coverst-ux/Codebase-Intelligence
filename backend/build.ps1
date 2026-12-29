$outputPath = Join-Path $PSScriptRoot "main.exe"

$sourceFiles = @(
    (Join-Path $PSScriptRoot "main.cpp"),
    (Join-Path $PSScriptRoot "scanner/scanner.cpp"),
    (Join-Path $PSScriptRoot "analysis/file_analysis.cpp"),
    (Join-Path $PSScriptRoot "json_builder/json_builder.cpp"),
    {Join-Path $PSScriptRoot "analysis/dependency_analysis.cpp"}
)

& "C:\msys64\ucrt64\bin\g++.exe" `
    -std=c++20 `
    -g `
    @sourceFiles `
    -o $outputPath `
    -Wall `
    -Wextra

if ($LASTEXITCODE -ne 0){
    throw "Backend build failed"
}

Write-Host "Backend built successfully: $outputPath"