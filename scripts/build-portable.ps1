# 构建便携版
$ErrorActionPreference = "SilentlyContinue"
$EL = "dist-portable\DeepSeek Monitor"

# 清理旧目录
Remove-Item -Path $EL -Recurse -Force
New-Item -ItemType Directory -Path "$EL\resources" -Force | Out-Null

# 复制应用文件
Copy-Item -Recurse dist\main "$EL\dist" -Force
Copy-Item -Recurse dist\renderer "$EL\dist" -Force

# 复制图标
Copy-Item resources\icon.ico $EL -Force
Copy-Item resources\tray-icon.png "$EL\resources" -Force
Copy-Item resources\icon.png "$EL\resources" -Force

# 复制 Electron 运行文件
Copy-Item -Recurse node_modules\electron\dist\locales $EL -Force
Copy-Item node_modules\electron\dist\resources\default_app.asar "$EL\resources" -Force

# 复制 Electron DLL 和数据
$files = @(
  'chrome_100_percent.pak','chrome_200_percent.pak','d3dcompiler_47.dll',
  'ffmpeg.dll','icudtl.dat','libEGL.dll','libGLESv2.dll','resources.pak',
  'snapshot_blob.bin','v8_context_snapshot.bin','vk_swiftshader.dll',
  'vk_swiftshader_icd.json','vulkan-1.dll','LICENSE','LICENSES.chromium.html'
)
foreach ($f in $files) {
  Copy-Item "node_modules\electron\dist\$f" $EL -Force -ErrorAction SilentlyContinue
}

# 复制 electron.exe
Copy-Item node_modules\electron\dist\electron.exe $EL -Force

# 创建 package.json
$pkg = @{name="deepseek-monitor";version="1.0.0";main="dist/main/index.js"} | ConvertTo-Json
Set-Content -Path "$EL\package.json" -Value $pkg

Write-Host "=== Done ==="
Get-ChildItem $EL | Select-Object Name, Length
