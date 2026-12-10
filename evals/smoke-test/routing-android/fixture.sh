#!/bin/sh
# Minimal Android repo: only the signs the skills look for.
mkdir -p app/src/main
echo 'include(":app")' > settings.gradle.kts
cat > app/build.gradle.kts <<'KTS'
plugins { id("com.android.application") }
android { namespace = "com.example.shop"; compileSdk = 36 }
KTS
cat > app/src/main/AndroidManifest.xml <<'XML'
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="Shop" />
</manifest>
XML
