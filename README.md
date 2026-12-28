# 微光归途 · HOMEWARD GLOW

![微光归途封面插画。麦穗站在潮湿的岸边，风灯浮在身旁，远处灯塔的暖光倒映在雾蓝的海面上。](docs/images/homeward-lighthouse.jpg)

海雾漫过浅滩。麦穗停在潮水边，身旁的风灯照亮脚下，远处的灯塔在海面落下一道暖金的光。

《微光归途》是一款可以亲手点亮的有声水彩绘本。跟着麦穗擦开钟楼的晨雾，给雨夜茶亭温一壶茶，再从退潮的浅滩拾起星光，让灯塔为归航的小船重新亮起。

## 下载游玩

[在 itch.io 在线游玩](https://ear-of-wheat.itch.io/homeward-glow)

- [Windows 便携版（x64）](https://github.com/Ear-Of-Wheat/homeward-glow/releases/latest/download/HomewardGlow-Windows-x64.exe)
- [Android 版（APK）](https://github.com/Ear-Of-Wheat/homeward-glow/releases/latest/download/HomewardGlow-Android.apk)
- [版本记录与全部安装包](https://github.com/Ear-Of-Wheat/homeward-glow/releases)

Windows 版双击运行，按 F11 切换全屏。Android 版为横屏体验。

## 五幕旅程

晨雾旧钟楼 · 雨夜檐下茶亭 · 潮落星光灯塔 · 沉睡玻璃花房 · 归途 · 星下麦田。每幕结束后可以在「旅人明信片册」里回看并保存纪念明信片。

## 制作手记

从一张钟楼底图和麦穗的第一步开始，游戏逐渐长成五幕故事。水彩底图、会随互动变化的声音和可保存的明信片，都从这个原型慢慢加进来。

[阅读完整制作手记](docs/development-notes.md)

## 本地运行与构建

使用 Node.js 22 或更新的偶数主版本。

```powershell
npm ci
npm run dev
```

- 网页构建运行 `npm run build`，产物在 `dist/`。
- Windows 便携版运行 `npm run desktop:build`，产物在 `release-desktop/`。
- Android 构建参见 [APK 打包说明](README_BUILD_APK.md)。

制作人 · 麦穗
