# Fluttroom · Capacitor ile Android (APK) ve iOS Kurulum Rehberi

Bu rehber, **Fluttroom** React + Vite uygulamasını **Capacitor** kullanarak yerel Android (APK/AAB) ve iOS uygulamalarına dönüştürmek için gereken adımları içerir.

---

## 1. Ön Koşullar

- **Node.js 20+** ve **npm**
- **Android için:** Android Studio (Android SDK + JDK 17+)
- **iOS için:** macOS, Xcode ve CocoaPods (`sudo gem install cocoapods`)

---

## 2. Web Uygulamasını Derleme (`dist/`)

Önce bağımlılıkları kurun ve Vite üretim derlemesini alın:

```bash
npm install
npm run build
```

Bu işlem tüm statik dosyaları `dist/` klasörüne üretir (`capacitor.config.ts` içinde `webDir: 'dist'` tanımlıdır).

---

## 3. Capacitor Paketlerini Kurma

Projeye Capacitor çekirdeğini, CLI aracını ve hedef platform paketlerini ekleyin:

```bash
npm install @capacitor/core
npm install -D @capacitor/cli
npm install @capacitor/android @capacitor/ios
```

*(İsteğe bağlı durum çubuğu ve açılış ekranı eklentileri için:)*

```bash
npm install @capacitor/status-bar @capacitor/splash-screen
```

---

## 4. Android ve iOS Platformlarını Ekleme

`capacitor.config.ts` dosyası projede hazırdır. Platform klasörlerini oluşturmak için:

### Android ekleme
```bash
npx cap add android
```

### iOS ekleme (sadece macOS)
```bash
npx cap add ios
```

Kodda her değişiklik yaptığınızda önce derleyin, ardından yerel platformlarla eşitleyin:

```bash
npm run build
npx cap sync
```

---

## 5. Android APK Oluşturma

### Yöntem A · Android Studio ile (Önerilen)

1. Android projesini Android Studio'da açın:
   ```bash
   npx cap open android
   ```
2. Gradle eşitlemesinin (Gradle Sync) bitmesini bekleyin.
3. **Debug APK için:** Üst menüden `Build > Build Bundle(s) / APK(s) > Build APK(s)` seçin.
   - Çıktı yolu: `android/app/build/outputs/apk/debug/app-debug.apk`
4. **İmzalı Release APK / AAB için:**
   - Üst menüden `Build > Generate Signed Bundle / APK...` seçin.
   - `APK` (doğrudan yükleme) veya `Android App Bundle` (Google Play) seçeneğini işaretleyin.
   - Mevcut keystore dosyanızı seçin veya `Create new...` ile yeni bir imzalama anahtarı oluşturun.
   - `release` varyantını seçip işlemi tamamlayın.

### Yöntem B · Komut Satırından (Gradle)

```bash
cd android
./gradlew assembleDebug
```

Windows PowerShell / CMD üzerinde:

```powershell
cd android
.\gradlew.bat assembleDebug
```

Oluşan APK dosyası şu konumda yer alır:
`android/app/build/outputs/apk/debug/app-debug.apk`

İmzalı sürüm derlemek için keystore yapılandırmasını `android/app/build.gradle` içine ekledikten sonra `./gradlew assembleRelease` çalıştırabilirsiniz.

---

## 6. iOS Uygulamasını Derleme ve Çalıştırma (macOS)

1. iOS projesini Xcode'da açın:
   ```bash
   npx cap open ios
   ```
2. Sol panelden **App** hedefine tıklayın ve **Signing & Capabilities** sekmesinden Apple Developer hesabınızı (Team) seçin.
3. Üstten fiziksel iPhone veya Simülatör seçip **Run (▶)** ile çalıştırın.
4. App Store veya TestFlight için `Product > Archive` adımını kullanın.

---

## 7. Güvenli Alan (Safe Area) ve Gizlilik Notları

- `index.html` dosyasında `viewport-fit=cover` ve tüm görünümlerde `env(safe-area-inset-*)` tanımlıdır; çentikli (notch / Dynamic Island) telefonlarda ve Android hareket çubuğunda arayüz güvenli alanda kalır.
- Fotoğraflar cihaz içi **IndexedDB** üzerinde, ayarlar ve dil tercihi ise **localStorage** üzerinde saklanır.
- Uygulama %100 çevrimdışı çalışır; ağ isteği, bulut servisi veya yapay zekâ API anahtarı gerektirmez. 193 dil paketi derleme aşamasında `dist/` içine eklenir.
