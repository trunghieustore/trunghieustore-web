; Bộ cài một chạm cho THS Quản trị. Chạy: npm run dong-goi (cần makensis). Không cần quyền quản trị máy.
Unicode true
!include MUI2.nsh
!include x64.nsh
!include WinVer.nsh
!ifndef BAN
  !define BAN "1.0.0"
!endif
!define TEN "THS Quản trị"
!define EXE "THS Quan tri.exe"
!define GO "Software\Microsoft\Windows\CurrentVersion\Uninstall\THSQuanTri"
Name "${TEN}"
OutFile "dist/THS-Quan-tri-cai-dat.exe"
InstallDir "$LOCALAPPDATA\Programs\THSQuanTri"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ShowInstDetails nevershow
ShowUninstDetails nevershow
AutoCloseWindow true
VIProductVersion "${BAN}.0"
VIAddVersionKey "ProductName" "THS Quan tri"
VIAddVersionKey "FileDescription" "Cai dat THS Quan tri"
VIAddVersionKey "CompanyName" "Trung Hieu Store"
VIAddVersionKey "LegalCopyright" "Trung Hieu Store"
VIAddVersionKey "FileVersion" "${BAN}"
!define MUI_ICON "build/icon.ico"
!define MUI_UNICON "build/icon.ico"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "App cần Windows 10 hoặc 11, bản 64 bit." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Sleep 400
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "dist/win-unpacked/*.*"
  CreateShortcut "$DESKTOP\${TEN}.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\${TEN}.lnk" "$INSTDIR\${EXE}"
  WriteUninstaller "$INSTDIR\Go-cai-dat.exe"
  WriteRegStr HKCU "${GO}" "DisplayName" "${TEN}"
  WriteRegStr HKCU "${GO}" "DisplayVersion" "${BAN}"
  WriteRegStr HKCU "${GO}" "Publisher" "Trung Hieu Store"
  WriteRegStr HKCU "${GO}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${GO}" "UninstallString" '"$INSTDIR\Go-cai-dat.exe"'
  WriteRegDWORD HKCU "${GO}" "NoModify" 1
  WriteRegDWORD HKCU "${GO}" "NoRepair" 1
  WriteRegDWORD HKCU "${GO}" "EstimatedSize" 320000
SectionEnd

Function .onInstSuccess
  IfSilent +2
  Exec '"$INSTDIR\${EXE}"'
FunctionEnd

Section Uninstall
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Sleep 400
  Delete "$DESKTOP\${TEN}.lnk"
  Delete "$SMPROGRAMS\${TEN}.lnk"
  ; thư mục cố định do bộ cài tạo, không có tệp riêng của người dùng
  RMDir /r "$LOCALAPPDATA\Programs\THSQuanTri"
  DeleteRegKey HKCU "${GO}"
SectionEnd
