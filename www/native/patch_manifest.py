# Ergänzt das AndroidManifest um alles, was Health Connect für die Erlaubnis-Abfrage braucht.
import re, sys
p = 'android/app/src/main/AndroidManifest.xml'
m = open(p, encoding='utf-8').read()

perms = ['android.permission.health.READ_STEPS', 'android.permission.USE_BIOMETRIC', 'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.CAMERA', 'android.permission.POST_NOTIFICATIONS', 'android.permission.VIBRATE']
for perm in perms:
    if perm not in m:
        m = m.replace('<application', f'<uses-permission android:name="{perm}" />\n    <application', 1)

if 'com.google.android.apps.healthdata' not in m:
    m = m.replace('<application', '<queries>\n        <package android:name="com.google.android.apps.healthdata" />\n    </queries>\n    <application', 1)

# Android 13 und älter: Begründungs-Intent an der Hauptaktivität
if 'ACTION_SHOW_PERMISSIONS_RATIONALE' not in m:
    m = re.sub(r'(<activity[^>]*android:name="\.MainActivity"[^>]*>)', r'\1\n            <intent-filter>\n                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />\n            </intent-filter>', m, count=1, flags=re.S)

# Android 14+: Activity-Alias für die Berechtigungs-Übersicht
if 'ViewPermissionUsageActivity' not in m:
    alias = '''
        <activity-alias
            android:name="ViewPermissionUsageActivity"
            android:exported="true"
            android:targetActivity=".MainActivity"
            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">
            <intent-filter>
                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
            </intent-filter>
        </activity-alias>
    '''
    m = m.replace('</application>', alias + '\n    </application>', 1)

# Startbildschirm-Widget
if 'PixelWidgetProvider' not in m:
    rec = '''
        <receiver
            android:name=".PixelWidgetProvider"
            android:exported="false">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/pixel_widget_info" />
        </receiver>
    '''
    m = m.replace('</application>', rec + '\n    </application>', 1)

# Backups in Dokumente/PixelYou (ältere Android-Versionen brauchen dafür die Speicher-Berechtigung)
if 'WRITE_EXTERNAL_STORAGE' not in m:
    m = m.replace('<application', '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />\n    <application', 1)
if 'requestLegacyExternalStorage' not in m:
    m = m.replace('<application', '<application android:requestLegacyExternalStorage="true"', 1)

# v3.255: Keine automatische Google-Cloud-Sicherung der App-Daten. Sie würde Tagebuch, Fotos und Finanzen am App-Passwort vorbei
# (unverschlüsselt aus Sicht der App) in die Cloud legen. Gesichert wird über die eigenen, verschlüsselbaren Backup-Dateien.
m = re.sub(r'android:allowBackup="true"', 'android:allowBackup="false"', m)
if 'android:allowBackup' not in m:
    m = m.replace('<application', '<application android:allowBackup="false"', 1)
if 'android:fullBackupContent' not in m:
    m = m.replace('<application', '<application android:fullBackupContent="false"', 1)

# Tastatur: Fenster verkleinert sich, damit das Eingabefeld nicht verdeckt wird
if 'windowSoftInputMode' not in m:
    m = re.sub(r'(<activity[^>]*android:name="\.MainActivity")', r'\1 android:windowSoftInputMode="adjustResize"', m, count=1, flags=re.S)

open(p, 'w', encoding='utf-8').write(m)
print(m)
