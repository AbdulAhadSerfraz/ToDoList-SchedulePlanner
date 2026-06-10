# EAS Build Setup Guide for Firebase Integration

## Overview
This guide walks you through setting up EAS Build with full native Firebase Analytics and Crashlytics support.

---

## Prerequisites

1. **Expo Account**: Sign up at https://expo.dev
2. **Firebase Project**: Create at https://console.firebase.google.com
3. **EAS CLI**: Will be installed globally

---

## Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

---

## Step 2: Login to Expo

```bash
eas login
```

---

## Step 3: Configure Firebase

### For Android:

1. Go to Firebase Console → Project Settings → General
2. Click "Add App" → Android
3. Enter package name: `com.yourcompany.todolist`
4. Download `google-services.json`
5. Place it in your project root: `./google-services.json`

### For iOS:

1. Go to Firebase Console → Project Settings → General
2. Click "Add App" → iOS
3. Enter bundle ID: `com.yourcompany.todolist`
4. Download `GoogleService-Info.plist`
5. Place it in your project root: `./GoogleService-Info.plist`

---

## Step 4: Configure Project

### Update app.json (Already Done ✓)

Your `app.json` already includes:
- Firebase plugin configuration
- Google services file references
- Build properties for iOS

### Update .gitignore

Add these lines to your `.gitignore`:

```
# Firebase Configuration Files (keep private)
google-services.json
GoogleService-Info.plist

# EAS
.eas/
```

**IMPORTANT**: Never commit `google-services.json` or `GoogleService-Info.plist` to version control!

---

## Step 5: Build Development Client

### Option A: Build for Android Emulator

```bash
eas build --profile development --platform android
```

### Option B: Build for Android Device

```bash
eas build --profile development:device --platform android
```

### Option C: Build for iOS Simulator

```bash
eas build --profile development --platform ios
```

### Option D: Build for iOS Device

```bash
eas build --profile development:device --platform ios
```

---

## Step 6: Install Development Client

After the build completes:

1. Download the build artifact from the provided URL
2. **Android**: Install APK on device/emulator
3. **iOS**: Install via TestFlight or direct install

---

## Step 7: Run Development Build

Instead of `expo start`, use:

```bash
npx expo start --dev-client
```

Then press:
- `a` - Run on Android
- `i` - Run on iOS

---

## Build Profiles Explained

### `development`
- Includes development client
- Fast refresh enabled
- Best for active development
- Distribution: Internal (apk for Android, simulator for iOS)

### `development:device`
- Same as `development` but for physical devices
- Requires device registration for iOS

### `preview`
- Production-like build for testing
- Internal distribution
- Good for QA testing

### `preview:store`
- Ready for Play Store/App Store submission
- Store distribution
- Signed with store certificates

### `production`
- Final release build
- Auto-increments version numbers
- Ready for app stores

---

## Common Issues & Solutions

### Issue 1: "Native module not found"
**Solution**: You need to use the development client, not Expo Go

### Issue 2: Build fails with Firebase errors
**Solution**: 
1. Verify `google-services.json` is in project root
2. Check package name matches exactly
3. Ensure Firebase project has the app registered

### Issue 3: iOS build fails with "useFrameworks" error
**Solution**: Already configured in app.json with `expo-build-properties`

### Issue 4: Analytics not showing in Firebase Console
**Solution**: 
- Wait 24 hours for first data
- Enable DebugView in Firebase for real-time testing
- Check if using development client (not Expo Go)

---

## Testing Firebase Integration

### Verify Analytics:

1. Run app with development client
2. Perform actions (create task, complete task, etc.)
3. Go to Firebase Console → Analytics → DebugView
4. Should see events appearing in real-time

### Verify Crashlytics:

Add a test crash button in development:

```typescript
import crashlytics from '@react-native-firebase/crashlytics';

// Add this button in a debug screen
<Button
  title="Test Crash"
  onPress={() => crashlytics().crash()}
/>
```

---

## Production Deployment

### Build for Production:

```bash
# Android

eas build --profile production --platform android

# iOS

eas build --profile production --platform ios
```

### Submit to Stores:

```bash
# Android (Play Store)

eas submit --platform android

# iOS (App Store)

eas submit --platform ios
```

---

## Additional Configuration

### Enable ProGuard (Android)

Create `android/proguard-rules.pro`:

```proguard
# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
```

### iOS Additional Setup

If using Cocoapods, run:

```bash
cd ios && pod install && cd ..
```

---

## Environment Variables (Optional)

For different Firebase projects per environment, create:

**`.env.development`**:
```
FIREBASE_PROJECT_ID=your-project-dev
```

**`.env.production`**:
```
FIREBASE_PROJECT_ID=your-project-prod
```

Use `eas secret:create` for sensitive values:

```bash
eas secret:create --name FIREBASE_API_KEY --value your-api-key
```

---

## Support & Resources

- **EAS Documentation**: https://docs.expo.dev/build/introduction/
- **Firebase React Native**: https://rnfirebase.io/
- **Expo Firebase**: https://docs.expo.dev/guides/using-firebase/
- **EAS Build Troubleshooting**: https://docs.expo.dev/build-reference/troubleshooting/

---

## Quick Start Checklist

- [ ] Created Firebase project
- [ ] Added Android app in Firebase
- [ ] Downloaded `google-services.json`
- [ ] Placed `google-services.json` in project root
- [ ] Added to `.gitignore`
- [ ] Installed EAS CLI: `npm install -g eas-cli`
- [ ] Logged in: `eas login`
- [ ] Ran: `eas build --profile development --platform android`
- [ ] Downloaded and installed development client
- [ ] Ran: `npx expo start --dev-client`
- [ ] Verified events in Firebase DebugView

---

## Need Help?

If you encounter issues:

1. Check build logs: `eas build:logs`
2. View build status: `eas build:list`
3. Clean and rebuild: `npx expo prebuild --clean`
4. Reset cache: `npx expo start --clear`

**Your app is now configured for EAS Build with full Firebase native support!** 🚀
