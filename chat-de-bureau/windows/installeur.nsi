; Installeur de Chat de bureau — pour l'utilisateur courant, sans droits administrateur.
; makensis -DVERSION=1.0.0 -DSOURCE=<dossier du paquet> -DSORTIE=<fichier .exe> installeur.nsi
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user
!include "MUI2.nsh"

!define NOM "Chat de bureau"
!define CLE "Software\Microsoft\Windows\CurrentVersion\Uninstall\ChatDeBureau"
!define DEMARRAGE "Software\Microsoft\Windows\CurrentVersion\Run"
!define ID "fr.chatdebureau.app"

Name "${NOM}"
OutFile "${SORTIE}"
InstallDir "$LOCALAPPDATA\Programs\${NOM}"
BrandingText "${NOM} ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1036 "ProductName" "${NOM}"
VIAddVersionKey /LANG=1036 "FileDescription" "Installation de ${NOM}"
VIAddVersionKey /LANG=1036 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1036 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1036 "LegalCopyright" ""

!define MUI_ICON "${__FILEDIR__}\icone.ico"
!define MUI_UNICON "${__FILEDIR__}\icone.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TEXT "Un chat en pixel art va s'installer dans le coin de votre écran, juste au-dessus de la barre des tâches. Il réagit à votre souris.$\r$\n$\r$\nL'installation est faite pour vous seul, sans droits administrateur, et l'application n'utilise pas Internet."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${NOM}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Lancer le chat maintenant"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Lancer le chat à chaque démarrage de Windows"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION AuDemarrage
!define MUI_FINISHPAGE_TEXT "Le chat est installé. Clic droit sur lui, ou sur son icône près de l'horloge, pour la tenue, la taille, la place, et « Quitter »."

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"

Function AuDemarrage
  WriteRegStr HKCU "${DEMARRAGE}" "${ID}" '"$INSTDIR\${NOM}.exe"'
FunctionEnd

Section "Chat de bureau"
  ; une version déjà ouverte est fermée avant d'être remplacée
  nsExec::Exec 'taskkill /F /IM "${NOM}.exe"'
  Sleep 400
  SetOutPath "$INSTDIR"
  File /r "${SOURCE}\*.*"
  WriteUninstaller "$INSTDIR\Désinstaller.exe"
  CreateShortcut "$SMPROGRAMS\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  CreateShortcut "$DESKTOP\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  ; 2.7.2 : secours si un fond noir cache tout ; le choix est retenu (menu Affichage pour revenir en Automatique)
  CreateShortcut "$SMPROGRAMS\${NOM} (si fond noir).lnk" "$INSTDIR\${NOM}.exe" "--affichage=decoupe"
  WriteRegStr HKCU "${CLE}" "DisplayName" "${NOM}"
  WriteRegStr HKCU "${CLE}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${CLE}" "Publisher" "${NOM}"
  WriteRegStr HKCU "${CLE}" "DisplayIcon" "$INSTDIR\${NOM}.exe"
  WriteRegStr HKCU "${CLE}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CLE}" "UninstallString" '"$INSTDIR\Désinstaller.exe"'
  WriteRegDWORD HKCU "${CLE}" "NoModify" 1
  WriteRegDWORD HKCU "${CLE}" "NoRepair" 1
  WriteRegDWORD HKCU "${CLE}" "EstimatedSize" 280000
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "${NOM}.exe"'
  Sleep 400
  Delete "$SMPROGRAMS\${NOM}.lnk"
  Delete "$DESKTOP\${NOM}.lnk"
  Delete "$SMPROGRAMS\${NOM} (si fond noir).lnk"
  DeleteRegValue HKCU "${DEMARRAGE}" "${ID}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "${ID}"
  DeleteRegKey HKCU "${CLE}"
  RMDir /r "$INSTDIR"
  RMDir /r "$APPDATA\${NOM}"
SectionEnd
