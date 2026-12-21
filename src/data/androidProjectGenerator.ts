import type {LauncherApp, LauncherConfig, ProjectFile} from '../types/launcher';
import {getShapeCornerDp} from './defaults';

function hexToKotlinColor(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase().padEnd(6, '0').slice(0, 6);
  return `Color(0xFF${clean})`;
}

export function generateAndroidProject(
  config: LauncherConfig,
  apps: LauncherApp[],
): ProjectFile[] {
  const safePackage =
    config.packageId && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(config.packageId)
      ? config.packageId
      : 'com.kenji.home';
  const packagePath = safePackage.replace(/\./g, '/');
  const cornerDp = getShapeCornerDp(config.iconShape);
  const accentColor = hexToKotlinColor(config.accentHex);
  const isDarkDefault = config.themeMode !== 'light';
  const dockPackages = apps
    .filter((a) => a.inDock && !a.hidden)
    .slice(0, config.dockSize)
    .map((a) => `"${a.packageName}"`)
    .join(',\n        ');
  const hiddenPackages = apps
    .filter((a) => a.hidden)
    .map((a) => `"${a.packageName}"`)
    .join(',\n        ');
  const safeName = config.launcherName.trim() || 'Kenji Home';

  return [
    {
      path: 'settings.gradle.kts',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${safeName}"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.10.2-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
    },
    {
      path: 'gradlew',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `#!/bin/sh
set -e

APP_HOME="$(cd "$(dirname "$0")" && pwd)"
WRAPPER_JAR="$APP_HOME/gradle/wrapper/gradle-wrapper.jar"

if [ -f "$WRAPPER_JAR" ]; then
  exec java -jar "$WRAPPER_JAR" "$@"
elif command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
else
  echo "Erreur : gradle-wrapper.jar est absent et Gradle n'est pas installé." >&2
  echo "Ouvrez le projet dans Android Studio ou utilisez GitHub Actions (.github/workflows/apk.yml)." >&2
  exit 1
fi
`,
    },
    {
      path: 'gradlew.bat',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `@echo off
setlocal
set APP_HOME=%~dp0
if exist "%APP_HOME%gradle\\wrapper\\gradle-wrapper.jar" (
  java -jar "%APP_HOME%gradle\\wrapper\\gradle-wrapper.jar" %*
  exit /b %ERRORLEVEL%
)
where gradle >nul 2>nul
if %ERRORLEVEL%==0 (
  gradle %*
  exit /b %ERRORLEVEL%
)
echo Erreur : gradle-wrapper.jar est absent et Gradle n'est pas installe. 1>&2
exit /b 1
`,
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.10.2-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
    },
    {
      path: 'gradlew',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `#!/bin/sh
set -e

APP_HOME="$(cd "$(dirname "$0")" && pwd)"
WRAPPER_JAR="$APP_HOME/gradle/wrapper/gradle-wrapper.jar"

if [ -f "$WRAPPER_JAR" ]; then
  exec java -jar "$WRAPPER_JAR" "$@"
elif command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
else
  echo "Erreur : gradle-wrapper.jar est absent et Gradle n'est pas installé." >&2
  echo "Ouvrez le projet dans Android Studio ou utilisez GitHub Actions (.github/workflows/apk.yml)." >&2
  exit 1
fi
`,
    },
    {
      path: 'gradlew.bat',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `@echo off
setlocal
set APP_HOME=%~dp0
if exist "%APP_HOME%gradle\\wrapper\\gradle-wrapper.jar" (
  java -jar "%APP_HOME%gradle\\wrapper\\gradle-wrapper.jar" %*
  exit /b %ERRORLEVEL%
)
where gradle >nul 2>nul
if %ERRORLEVEL%==0 (
  gradle %*
  exit /b %ERRORLEVEL%
)
echo Erreur : gradle-wrapper.jar est absent et Gradle n'est pas installe. 1>&2
exit /b 1
`,
    },
    {
      path: 'app/proguard-rules.pro',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `# Règles ProGuard / R8 pour ${safeName}
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
`,
    },
    {
      path: 'app/build.gradle.kts',
      group: 'Projet Gradle',
      language: 'gradle',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "${safePackage}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${safePackage}"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.10.01")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.datastore:datastore-preferences:1.1.1")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Requis pour lister les applications installées par l'utilisateur sur Android 11+ -->
    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.KenjiHome">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:clearTaskOnLaunch="true"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustResize"
            android:configChanges="orientation|screenSize|screenLayout|keyboardHidden|uiMode">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${safeName}</string>
    <string name="search_placeholder">Rechercher une application...</string>
    <string name="drawer_title">Applications</string>
    <string name="settings_title">Paramètres ${safeName}</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.KenjiHome" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowShowWallpaper">true</item>
        <item name="android:windowBackground">@android:color/transparent</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>
</resources>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#14161A"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${config.accentHex.startsWith('#') ? config.accentHex : '#C84B31'}"
        android:pathData="M34,34h16v16h-16zM58,34h16v16h-16zM34,58h16v16h-16z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M58,58h16v16h-16z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      group: 'Manifeste & Ressources',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.*
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import ${safePackage}.data.AppRepository
import ${safePackage}.data.LauncherConfigStore
import ${safePackage}.data.LauncherSettings
import ${safePackage}.ui.AppDrawerSheet
import ${safePackage}.ui.HomeScreen
import ${safePackage}.ui.SettingsScreen
import ${safePackage}.ui.theme.KenjiTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {

    private lateinit var repository: AppRepository
    private lateinit var configStore: LauncherConfigStore
    private var reloadTrigger by mutableIntStateOf(0)

    private val packageReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            reloadTrigger++
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        repository = AppRepository(this)
        configStore = LauncherConfigStore(this)

        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addAction(Intent.ACTION_PACKAGE_CHANGED)
            addDataScheme("package")
        }
        ContextCompat.registerReceiver(
            this,
            packageReceiver,
            filter,
            ContextCompat.RECEIVER_EXPORTED
        )

        setContent {
            val settings by configStore.settingsFlow.collectAsState(initial = LauncherSettings.DEFAULT)
            var apps by remember { mutableStateOf(emptyList<${safePackage}.data.InstalledApp>()) }
            var showDrawer by remember { mutableStateOf(false) }
            var showSettings by remember { mutableStateOf(false) }

            LaunchedEffect(reloadTrigger) {
                apps = withContext(Dispatchers.IO) { repository.loadInstalledApps() }
            }

            // Un lanceur Android ne doit jamais se fermer sur le bouton Retour
            BackHandler(enabled = true) {
                when {
                    showSettings -> showSettings = false
                    showDrawer -> showDrawer = false
                }
            }

            KenjiTheme(darkTheme = settings.darkTheme, accentColor = settings.accentColor) {
                when {
                    showSettings -> SettingsScreen(
                        settings = settings,
                        onUpdate = { updated ->
                            lifecycleScope.launch { configStore.save(updated) }
                        },
                        onBack = { showSettings = false }
                    )

                    else -> {
                        HomeScreen(
                            settings = settings,
                            apps = apps.filterNot { it.packageName in settings.hiddenPackages },
                            onLaunchApp = { pkg -> repository.launchApp(pkg) },
                            onOpenDrawer = { showDrawer = true },
                            onOpenSettings = { showSettings = true }
                        )

                        if (showDrawer) {
                            AppDrawerSheet(
                                settings = settings,
                                apps = apps.filterNot { it.packageName in settings.hiddenPackages },
                                onLaunchApp = { pkg ->
                                    showDrawer = false
                                    repository.launchApp(pkg)
                                },
                                onToggleDock = { pkg ->
                                    lifecycleScope.launch {
                                        val next = settings.dockPackages.toMutableList()
                                        if (pkg in next) next.remove(pkg)
                                        else if (next.size < settings.dockSize) next.add(pkg)
                                        configStore.save(settings.copy(dockPackages = next))
                                    }
                                },
                                onToggleHidden = { pkg ->
                                    lifecycleScope.launch {
                                        val next = settings.hiddenPackages.toMutableSet()
                                        if (pkg in next) next.remove(pkg) else next.add(pkg)
                                        configStore.save(settings.copy(hiddenPackages = next))
                                    }
                                },
                                onDismiss = { showDrawer = false }
                            )
                        }
                    }
                }
            }
        }
    }

    override fun onDestroy() {
        unregisterReceiver(packageReceiver)
        super.onDestroy()
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/data/LauncherConfig.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.data

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.datastore.preferences.core.*
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.kenjiDataStore by preferencesDataStore(name = "kenji_home_prefs")

data class LauncherSettings(
    val launcherName: String = "${safeName}",
    val darkTheme: Boolean = ${isDarkDefault},
    val accentColor: Color = ${accentColor},
    val gridColumns: Int = ${config.gridColumns},
    val gridRows: Int = ${config.gridRows},
    val iconSizeDp: Int = ${config.iconSize},
    val iconCornerDp: Int = ${cornerDp},
    val useNativeIcons: Boolean = ${config.useNativeIcons},
    val showLabels: Boolean = ${config.showLabels},
    val minimalTextMode: Boolean = ${config.iconStyle === 'text-only'},
    val clock24h: Boolean = ${config.clock24h},
    val searchBarAtBottom: Boolean = ${config.searchBarPosition === 'bottom'},
    val searchBarVisible: Boolean = ${config.searchBarPosition !== 'hidden'},
    val dockSize: Int = ${config.dockSize},
    val focusMinutes: Int = ${config.focusMinutes},
    val greetingName: String = "${config.greetingName.replace(/"/g, '')}",
    val dockPackages: List<String> = listOf(
        ${dockPackages || '"com.android.dialer"'}
    ),
    val hiddenPackages: Set<String> = setOf(
        ${hiddenPackages}
    )
) {
    companion object {
        val DEFAULT = LauncherSettings()
    }
}

class LauncherConfigStore(private val context: Context) {

    private object Keys {
        val DARK_THEME = booleanPreferencesKey("dark_theme")
        val GRID_COLUMNS = intPreferencesKey("grid_columns")
        val SHOW_LABELS = booleanPreferencesKey("show_labels")
        val USE_NATIVE_ICONS = booleanPreferencesKey("use_native_icons")
        val MINIMAL_MODE = booleanPreferencesKey("minimal_mode")
        val ICON_CORNER_DP = intPreferencesKey("icon_corner_dp")
        val DOCK_PACKAGES = stringPreferencesKey("dock_packages")
        val HIDDEN_PACKAGES = stringSetPreferencesKey("hidden_packages")
    }

    val settingsFlow: Flow<LauncherSettings> = context.kenjiDataStore.data.map { prefs ->
        val d = LauncherSettings.DEFAULT
        LauncherSettings(
            darkTheme = prefs[Keys.DARK_THEME] ?: d.darkTheme,
            gridColumns = prefs[Keys.GRID_COLUMNS] ?: d.gridColumns,
            showLabels = prefs[Keys.SHOW_LABELS] ?: d.showLabels,
            useNativeIcons = prefs[Keys.USE_NATIVE_ICONS] ?: d.useNativeIcons,
            minimalTextMode = prefs[Keys.MINIMAL_MODE] ?: d.minimalTextMode,
            iconCornerDp = prefs[Keys.ICON_CORNER_DP] ?: d.iconCornerDp,
            dockPackages = prefs[Keys.DOCK_PACKAGES]
                ?.split(",")
                ?.filter { it.isNotBlank() }
                ?: d.dockPackages,
            hiddenPackages = prefs[Keys.HIDDEN_PACKAGES] ?: d.hiddenPackages
        )
    }

    suspend fun save(settings: LauncherSettings) {
        context.kenjiDataStore.edit { prefs ->
            prefs[Keys.DARK_THEME] = settings.darkTheme
            prefs[Keys.GRID_COLUMNS] = settings.gridColumns
            prefs[Keys.SHOW_LABELS] = settings.showLabels
            prefs[Keys.USE_NATIVE_ICONS] = settings.useNativeIcons
            prefs[Keys.MINIMAL_MODE] = settings.minimalTextMode
            prefs[Keys.ICON_CORNER_DP] = settings.iconCornerDp
            prefs[Keys.DOCK_PACKAGES] = settings.dockPackages.joinToString(",")
            prefs[Keys.HIDDEN_PACKAGES] = settings.hiddenPackages
        }
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/data/AppRepository.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.data

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.AdaptiveIconDrawable
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap

data class InstalledApp(
    val label: String,
    val packageName: String,
    val icon: ImageBitmap?
)

class AppRepository(private val context: Context) {

    fun loadInstalledApps(): List<InstalledApp> {
        val pm = context.packageManager
        val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }

        val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(
                launcherIntent,
                PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_ALL.toLong())
            )
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(launcherIntent, PackageManager.MATCH_ALL)
        }

        // Taille haute définition basée sur la densité native de l'écran
        val targetSizePx = (64 * context.resources.displayMetrics.density).toInt().coerceIn(128, 256)

        return resolved
            .filter { it.activityInfo.packageName != context.packageName }
            .map { info ->
                val nativeDrawable = loadNativeIconDrawable(pm, info)
                InstalledApp(
                    label = info.loadLabel(pm).toString(),
                    packageName = info.activityInfo.packageName,
                    icon = nativeDrawable?.toCrispImageBitmap(targetSizePx)
                )
            }
            .distinctBy { it.packageName }
            .sortedBy { it.label.lowercase() }
    }

    private fun loadNativeIconDrawable(pm: PackageManager, info: ResolveInfo): Drawable? {
        val component = ComponentName(info.activityInfo.packageName, info.activityInfo.name)
        return try {
            // Priorité à l'icône d'activité native exacte du système (inclut le masque OEM du téléphone)
            pm.getActivityIcon(component)
        } catch (_: PackageManager.NameNotFoundException) {
            try {
                pm.getApplicationIcon(info.activityInfo.applicationInfo)
            } catch (_: PackageManager.NameNotFoundException) {
                info.loadIcon(pm)
            }
        }
    }

    fun launchApp(packageName: String) {
        val launchIntent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(launchIntent)
    }

    private fun Drawable.toCrispImageBitmap(sizePx: Int): ImageBitmap {
        if (this is BitmapDrawable && bitmap != null && bitmap.width >= sizePx / 2) {
            return bitmap.asImageBitmap()
        }
        val bitmap = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        if (this is AdaptiveIconDrawable) {
            setBounds(0, 0, canvas.width, canvas.height)
            draw(canvas)
        } else {
            val w = intrinsicWidth.takeIf { it > 0 } ?: sizePx
            val h = intrinsicHeight.takeIf { it > 0 } ?: sizePx
            val scale = minOf(sizePx.toFloat() / w, sizePx.toFloat() / h)
            val drawW = (w * scale).toInt()
            val drawH = (h * scale).toInt()
            val left = (sizePx - drawW) / 2
            val top = (sizePx - drawH) / 2
            setBounds(left, top, left + drawW, top + drawH)
            draw(canvas)
        }
        return bitmap.asImageBitmap()
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/ui/theme/KenjiTheme.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

@Composable
fun KenjiTheme(
    darkTheme: Boolean = ${isDarkDefault},
    accentColor: Color = ${accentColor},
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = accentColor,
            background = Color.Transparent,
            surface = Color(0xCC12151B),
            onSurface = Color(0xFFF3F4F6)
        )
    } else {
        lightColorScheme(
            primary = accentColor,
            background = Color.Transparent,
            surface = Color(0xDDFFFFFF),
            onSurface = Color(0xFF14161A)
        )
    }

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/ui/HomeScreen.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.ui

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${safePackage}.data.InstalledApp
import ${safePackage}.data.LauncherSettings
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun HomeScreen(
    settings: LauncherSettings,
    apps: List<InstalledApp>,
    onLaunchApp: (String) -> Unit,
    onOpenDrawer: () -> Unit,
    onOpenSettings: () -> Unit
) {
    var now by remember { mutableStateOf(Date()) }
    var searchQuery by remember { mutableStateOf("") }

    LaunchedEffect(Unit) {
        while (true) {
            now = Date()
            delay(1000)
        }
    }

    val timePattern = if (settings.clock24h) "HH:mm" else "hh:mm"
    val timeText = SimpleDateFormat(timePattern, Locale.FRENCH).format(now)
    val dateText = SimpleDateFormat("EEEE d MMMM", Locale.FRENCH).format(now)

    val dockApps = settings.dockPackages.mapNotNull { pkg ->
        apps.find { it.packageName == pkg }
    }.take(settings.dockSize)

    val homeApps = if (searchQuery.isBlank()) {
        apps.filterNot { it.packageName in settings.dockPackages }.take(settings.gridColumns * 3)
    } else {
        apps.filter { it.label.contains(searchQuery, ignoreCase = true) }
    }

    val fgColor = if (settings.darkTheme) Color.White else Color(0xFF14161A)
    val surfaceGlass = if (settings.darkTheme) Color(0x99101318) else Color(0xCCFFFFFF)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectVerticalDragGestures { _, dragAmount ->
                    if (dragAmount < -28f) onOpenDrawer()
                }
            }
            .systemBarsPadding()
            .padding(horizontal = 20.dp, vertical = 14.dp)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Horloge & accès paramètres
            Row(
                modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column {
                    Text(
                        text = timeText,
                        color = fgColor,
                        fontSize = 48.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = if (settings.greetingName.isNotBlank()) {
                            "\${settings.greetingName} · $dateText"
                        } else {
                            dateText.replaceFirstChar { it.uppercase() }
                        },
                        color = fgColor.copy(alpha = 0.78f),
                        fontSize = 14.sp
                    )
                }
                IconButton(onClick = onOpenSettings) {
                    Icon(
                        imageVector = Icons.Outlined.Settings,
                        contentDescription = "Paramètres",
                        tint = fgColor.copy(alpha = 0.85f)
                    )
                }
            }

            if (settings.searchBarVisible && !settings.searchBarAtBottom) {
                Spacer(Modifier.height(16.dp))
                SearchField(searchQuery, { searchQuery = it }, surfaceGlass, fgColor)
            }

            Spacer(Modifier.weight(1f))

            // Grille d'applications ou mode minimaliste texte seul
            if (settings.minimalTextMode && searchQuery.isBlank()) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    homeApps.take(7).forEach { app ->
                        Text(
                            text = app.label,
                            color = fgColor,
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { onLaunchApp(app.packageName) }
                                .padding(vertical = 4.dp, horizontal = 4.dp)
                        )
                    }
                }
            } else {
                LazyVerticalGrid(
                    columns = GridCells.Fixed(settings.gridColumns),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.heightIn(max = 360.dp)
                ) {
                    items(homeApps, key = { it.packageName }) { app ->
                        AppTile(
                            app = app,
                            settings = settings,
                            fgColor = fgColor,
                            onClick = { onLaunchApp(app.packageName) }
                        )
                    }
                }
            }

            Spacer(Modifier.height(14.dp))

            if (settings.searchBarVisible && settings.searchBarAtBottom) {
                SearchField(searchQuery, { searchQuery = it }, surfaceGlass, fgColor)
                Spacer(Modifier.height(10.dp))
            }

            // Bouton d'ouverture du tiroir
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onOpenDrawer() }
                    .padding(vertical = 4.dp),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Outlined.KeyboardArrowUp,
                    contentDescription = "Ouvrir le tiroir",
                    tint = fgColor.copy(alpha = 0.75f)
                )
            }

            // Dock fixe
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(26.dp))
                    .background(surfaceGlass)
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                dockApps.forEach { app ->
                    AppTile(
                        app = app,
                        settings = settings.copy(showLabels = false),
                        fgColor = fgColor,
                        onClick = { onLaunchApp(app.packageName) }
                    )
                }
            }
        }
    }
}

@Composable
private fun SearchField(
    query: String,
    onQueryChange: (String) -> Unit,
    surfaceColor: Color,
    fgColor: Color
) {
    OutlinedTextField(
        value = query,
        onValueChange = onQueryChange,
        singleLine = true,
        placeholder = { Text("Rechercher une application...", color = fgColor.copy(alpha = 0.6f)) },
        leadingIcon = {
            Icon(Icons.Outlined.Search, contentDescription = null, tint = fgColor.copy(alpha = 0.7f))
        },
        shape = RoundedCornerShape(18.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = surfaceColor,
            unfocusedContainerColor = surfaceColor,
            focusedBorderColor = Color.Transparent,
            unfocusedBorderColor = Color.Transparent,
            focusedTextColor = fgColor,
            unfocusedTextColor = fgColor
        ),
        modifier = Modifier.fillMaxWidth()
    )
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun AppTile(
    app: InstalledApp,
    settings: LauncherSettings,
    fgColor: Color,
    onClick: () -> Unit,
    onLongClick: (() -> Unit)? = null
) {
    val iconModifier = if (settings.useNativeIcons) {
        Modifier.size(settings.iconSizeDp.dp)
    } else {
        Modifier
            .size(settings.iconSizeDp.dp)
            .clip(RoundedCornerShape(settings.iconCornerDp.dp))
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .combinedClickable(
                onClick = onClick,
                onLongClick = onLongClick
            )
            .padding(4.dp)
    ) {
        if (app.icon != null) {
            Image(
                bitmap = app.icon,
                contentDescription = app.label,
                contentScale = ContentScale.Fit,
                modifier = iconModifier
            )
        } else {
            Box(
                modifier = Modifier
                    .size(settings.iconSizeDp.dp)
                    .clip(RoundedCornerShape(settings.iconCornerDp.dp))
                    .background(settings.accentColor),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = app.label.take(1).uppercase(),
                    color = Color.White,
                    fontWeight = FontWeight.Bold
                )
            }
        }
        if (settings.showLabels) {
            Spacer(Modifier.height(6.dp))
            Text(
                text = app.label,
                color = fgColor,
                fontSize = 11.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/ui/AppDrawerSheet.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.ui

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${safePackage}.data.InstalledApp
import ${safePackage}.data.LauncherSettings

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun AppDrawerSheet(
    settings: LauncherSettings,
    apps: List<InstalledApp>,
    onLaunchApp: (String) -> Unit,
    onToggleDock: (String) -> Unit,
    onToggleHidden: (String) -> Unit,
    onDismiss: () -> Unit
) {
    var query by remember { mutableStateOf("") }
    var selectedApp by remember { mutableStateOf<InstalledApp?>(null) }

    val filtered = remember(apps, query) {
        if (query.isBlank()) apps
        else apps.filter { it.label.contains(query, ignoreCase = true) }
    }

    val bg = if (settings.darkTheme) Color(0xF00E1117) else Color(0xF5F5F5F2)
    val fg = if (settings.darkTheme) Color.White else Color(0xFF14161A)

    Surface(
        color = bg,
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
                .padding(horizontal = 18.dp, vertical = 12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Applications (\${filtered.size})",
                    color = fg,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.SemiBold
                )
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Outlined.Close, contentDescription = "Fermer", tint = fg)
                }
            }

            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                singleLine = true,
                placeholder = { Text("Filtrer...") },
                leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
            )

            LazyVerticalGrid(
                columns = GridCells.Fixed(settings.gridColumns),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                contentPadding = PaddingValues(top = 12.dp, bottom = 28.dp),
                modifier = Modifier.fillMaxSize()
            ) {
                items(filtered, key = { it.packageName }) { app ->
                    AppTile(
                        app = app,
                        settings = settings.copy(showLabels = true),
                        fgColor = fg,
                        onClick = { onLaunchApp(app.packageName) },
                        onLongClick = { selectedApp = app }
                    )
                }
            }
        }
    }

    selectedApp?.let { app ->
        AlertDialog(
            onDismissRequest = { selectedApp = null },
            title = { Text(app.label) },
            text = { Text(app.packageName, fontSize = 12.sp) },
            confirmButton = {
                TextButton(onClick = {
                    onToggleDock(app.packageName)
                    selectedApp = null
                }) {
                    val inDock = app.packageName in settings.dockPackages
                    Text(if (inDock) "Retirer du dock" else "Ajouter au dock")
                }
            },
            dismissButton = {
                TextButton(onClick = {
                    onToggleHidden(app.packageName)
                    selectedApp = null
                }) {
                    Text("Masquer")
                }
            }
        )
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/ui/SettingsScreen.kt`,
      group: 'Code Kotlin',
      language: 'kotlin',
      content: `package ${safePackage}.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import ${safePackage}.data.LauncherSettings

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    settings: LauncherSettings,
    onUpdate: (LauncherSettings) -> Unit,
    onBack: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Paramètres ${safeName}") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Retour")
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .padding(20.dp)
                .fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(18.dp)
        ) {
            SettingToggleRow(
                label = "Mode sombre",
                checked = settings.darkTheme,
                onCheckedChange = { onUpdate(settings.copy(darkTheme = it)) }
            )
            SettingToggleRow(
                label = "Icônes natives du téléphone",
                checked = settings.useNativeIcons,
                onCheckedChange = { onUpdate(settings.copy(useNativeIcons = it)) }
            )
            SettingToggleRow(
                label = "Afficher les noms des applications",
                checked = settings.showLabels,
                onCheckedChange = { onUpdate(settings.copy(showLabels = it)) }
            )
            SettingToggleRow(
                label = "Mode minimaliste (texte seul)",
                checked = settings.minimalTextMode,
                onCheckedChange = { onUpdate(settings.copy(minimalTextMode = it)) }
            )
        }
    }
}

@Composable
private fun SettingToggleRow(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, style = MaterialTheme.typography.bodyLarge)
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
`,
    },
    {
      path: '.github/workflows/apk.yml',
      group: 'Compilation Cloud',
      language: 'yaml',
      content: `name: APK
on: [workflow_dispatch, push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: gradle/actions/setup-gradle@v4
      - run: gradle assembleDebug
      - uses: actions/upload-artifact@v4
        with:
          name: kenji-apk
          path: app/build/outputs/apk/debug/*.apk
`,
    },
    {
      path: 'README.md',
      group: 'Guide',
      language: 'markdown',
      content: `# ${safeName} — Projet Android (Kotlin / Jetpack Compose)

Ce projet a été généré automatiquement depuis le studio **${safeName}** avec vos réglages actuels :

- Paquet Android : \`${safePackage}\`
- Grille : \`${config.gridColumns} × ${config.gridRows}\`
- Thème : \`${config.themeMode}\`
- Couleur d'accentuation : \`${config.accentHex}\`
- Icônes natives du téléphone : \`${config.useNativeIcons ? 'activées' : 'masque personnalisé'}\`
- Forme des icônes (secours) : \`${config.iconShape}\` (\`${cornerDp} dp\`)
- Barre de recherche : \`${config.searchBarPosition}\`
- Taille du dock : \`${config.dockSize}\`

## Méthode 1 — Télécharger le fichier APK sans PC (GitHub Actions)

Le fichier \`.github/workflows/apk.yml\` compile automatiquement votre APK dans le cloud gratuitement :

1. Créez un dépôt GitHub (public ou privé) sur [github.com](https://github.com/new).
2. Décompressez ce ZIP et envoyez tous ses fichiers dans le dépôt (y compris le dossier caché \`.github\`).
3. Ouvrez l'onglet **Actions** du dépôt, cliquez sur **APK** puis sur **Run workflow** (ou faites un simple push).
4. Une fois terminé (environ 2 à 3 minutes), cliquez sur l'artefact **kenji-apk** pour télécharger le vrai fichier \`app-debug.apk\`.
5. Installez l'APK sur votre téléphone Android (autorisez l'installation depuis cette source si demandé), puis choisissez **${safeName}** comme application d'accueil par défaut.

## Méthode 2 — Compiler localement dans Android Studio

1. **Installer Android Studio** (version Ladybug ou plus récente).
2. **Décompresser l'archive ZIP** et ouvrir le dossier dans Android Studio (*File > Open*).
3. Laisser **Gradle** synchroniser les dépendances.
4. Connecter votre téléphone Android en USB (avec le *Débogage USB* activé), puis cliquer sur **Run**.
5. Pour exporter un fichier installable : menu **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Définir comme lanceur par défaut

Sur Android : **Paramètres > Applications > Applications par défaut > Application d'accueil > ${safeName}**.
`,
    },
  ];
}
