@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>nul || goto missing
if not defined JAVA_HOME if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr"
if not defined JAVA_HOME (
 where java.exe >nul 2>nul
 if errorlevel 1 goto missing
)
if not defined ANDROID_HOME if defined ANDROID_SDK_ROOT set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not exist "%ANDROID_HOME%\platforms\android-34\android.jar" goto missing
if not exist "node_modules\.bin\cap.cmd" (
 call npm.cmd ci
 if errorlevel 1 goto failed
)
call npm.cmd run android
if errorlevel 1 goto failed
call android\gradlew.bat -p android assembleDebug
if errorlevel 1 goto failed
copy /y "android\app\build\outputs\apk\debug\app-debug.apk" "FloatingIsles-debug.apk" >nul
if errorlevel 1 goto failed
echo OK: "%CD%\FloatingIsles-debug.apk"
explorer.exe /select,"%CD%\FloatingIsles-debug.apk"
pause
exit /b 0
:missing
echo Check Node.js, JDK 17 and Android SDK 34. See README_BUILD_APK.md
:failed
echo Build stopped. See the message above.
pause
exit /b 1
