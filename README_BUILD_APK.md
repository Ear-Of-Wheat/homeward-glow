# 《微光归途》一键导出安卓安装包

这是 Windows 版指南。日常使用只要双击工程根目录的 **Build-APK.cmd**。成功后资源管理器会选中同一目录里的 **FloatingIsles-debug.apk**。这是供自己和朋友试玩的调试版，正式上架需要另行签名。

## 第一次使用

1. 将整个工程解压到本地英文路径，例如 D:\Games\floating-isles-storybook。不要在压缩包内直接运行脚本。
2. 已有 Node.js 22.12 或更新的 LTS 版本可跳过安装。否则从 [Node.js](https://nodejs.org/) 安装，并保留 npm。
3. 安装 [Android Studio](https://developer.android.com/studio)，启动一次，完成默认设置。打开 **More Actions → SDK Manager**。如果已经进入工程，使用 **Tools → SDK Manager**。
4. 在 **SDK Platforms** 勾选 Android 14 (API 34)。在 **SDK Tools** 勾选 Android SDK Platform-Tools 和 Build-Tools，勾选 Show Package Details，确保安装 34.0.0。点击 Apply，阅读并接受需要的许可，等待安装完毕。
5. 脚本会先使用 JAVA_HOME，未设置时查找默认位置的 Android Studio 自带 Java。推荐 JDK 17。如果遇到 Java 版本不兼容，可安装 [Temurin 17 JDK](https://adoptium.net/temurin/releases/?version=17)，勾选设置 JAVA_HOME。非默认 SDK 目录请把系统用户变量 ANDROID_HOME 设为 SDK Manager 顶部显示的路径。
6. 双击 **Build-APK.cmd**。首次需要联网下载 npm 和 Gradle 依赖，直到出现 OK 才算成功。后续修改游戏后再次双击即可更新安装包。

## 装到手机

将 FloatingIsles-debug.apk 通过 USB 复制到安卓手机并点开，按系统提示允许该文件管理器安装这份应用。应用名为「微光归途」，包名为 com.maisui.floatingisles。升级请使用同一台电脑的原调试签名，卸载应用会删除本地存档。浏览器与 APK 的存档各自独立。

## 遇到问题

- 出现 Check Node.js 或 SDK 提示时，检查上面的安装步骤。设置环境变量后关闭旧窗口，再重新双击脚本。
- 下载超时请确认能访问 npm、Gradle、Google Maven 和 Maven Central，联网后重新运行。
- 想在 Android Studio 中调试，可在项目根目录运行以下命令，等待 Gradle 同步后点击 Run。

~~~powershell
npm.cmd ci
npm.cmd run android
npx.cmd cap open android
~~~

脚本使用 Capacitor 6。它先构建网页并同步原生插件，再执行 assembleDebug。原始输出在 android/app/build/outputs/apk/debug/app-debug.apk。

## 网页离线体验

运行 npm.cmd run build 后执行 npm.cmd run preview，打开命令窗口显示的 localhost 地址。首访联网等待缓存完成，关闭页面后断网重开同一地址。手机需要将 dist 目录部署到 HTTPS 站点，普通局域网 HTTP 地址无法注册离线服务。iPhone 可用 Safari 的分享菜单添加到主屏幕。开发服务器不启用离线服务。

通关后等待 2.5 秒，点明信片或「翻面」查看背面。电脑端保存到浏览器下载目录。手机分享面板中请选择保存图片或保存到文件，具体位置由系统和所选应用决定。清除站点数据也会清掉存档，请保留导出的 PNG。
