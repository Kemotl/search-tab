plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
    namespace = "com.kemo.app"
    compileSdk = 34
    defaultConfig { applicationId = "com.kemo.app"; minSdk = 24; targetSdk = 34; versionCode = (System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1); versionName = "1.${System.getenv("GITHUB_RUN_NUMBER") ?: "0"}" }
    signingConfigs { create("kemo") { storeFile = file("../kemo.keystore"); storePassword = "kemo123456"; keyAlias = "kemo"; keyPassword = "kemo123456" } }
    buildTypes {
        getByName("debug") { signingConfig = signingConfigs.getByName("kemo") }
        getByName("release") { isMinifyEnabled = false }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
