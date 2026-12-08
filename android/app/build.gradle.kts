import java.util.Properties
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

val localProperties = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}
fun localConfig(name: String): String = localProperties.getProperty(name, "")
fun buildConfig(name: String, property: String): String = System.getenv(name)?.takeIf { it.isNotBlank() } ?: localConfig(property)

val signingStorePath = buildConfig("ANDROID_KEYSTORE_PATH", "KEYSTORE_FILE")
val hasReleaseSigning = signingStorePath.isNotBlank()

android {
    namespace = "com.acesnetwork"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.acesnetwork"
        minSdk = 26
        targetSdk = 35
        versionCode = System.getenv("ANDROID_VERSION_CODE")?.toIntOrNull() ?: 1
        versionName = (System.getenv("ANDROID_VERSION_NAME")?.takeIf { it.isNotBlank() } ?: "0.1.0").removePrefix("v")
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables { useSupportLibrary = true }
        buildConfigField("String", "SUPABASE_URL", "\"" + localConfig("SUPABASE_URL") + "\"")
        buildConfigField("String", "SUPABASE_PUBLISHABLE_KEY", "\"" + localConfig("SUPABASE_PUBLISHABLE_KEY") + "\"")
    }
    signingConfigs {
        create("release") {
            if (hasReleaseSigning) {
                storeFile = rootProject.file(signingStorePath)
                storePassword = buildConfig("ANDROID_KEYSTORE_PASSWORD", "KEYSTORE_PASSWORD")
                keyAlias = buildConfig("ANDROID_KEY_ALIAS", "KEY_ALIAS")
                keyPassword = buildConfig("ANDROID_KEY_PASSWORD", "KEY_PASSWORD")
            }
        }
    }
    buildTypes {
        debug {
            // CI supplies the permanent app key so debug APKs can update each other.
            // Local developer builds without the private key use Android's local debug key.
            if (hasReleaseSigning) signingConfig = signingConfigs.getByName("release")
        }
        release {
            isMinifyEnabled = true
            signingConfig = signingConfigs.getByName("release")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlin {
        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_17)
        }
    }
    buildFeatures { compose = true; buildConfig = true }
    packaging { resources { excludes += "/META-INF/{AL2.0,LGPL2.1}" } }
}

configurations.configureEach {
    resolutionStrategy.eachDependency {
        when {
            requested.group == "androidx.lifecycle" -> useVersion("2.8.7")
            requested.group == "androidx.browser" -> useVersion("1.9.0")
            requested.group == "co.touchlab" && requested.name.startsWith("kermit-") -> useVersion("2.1.0")
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation("io.coil-kt:coil-compose:2.7.0")
    implementation(libs.androidx.navigation.compose)
    implementation(libs.supabase.auth)
    implementation(libs.supabase.postgrest)
    implementation(libs.supabase.storage)
    implementation(libs.supabase.realtime)
    implementation(libs.ktor.client.android)
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}