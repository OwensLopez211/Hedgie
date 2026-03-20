import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
// Uncomment when you have a video file:
// import { Video, ResizeMode } from 'expo-av';

const { height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Animated Background Gradient (fallback or always) */}
      <LinearGradient
        colors={['#0f0f1a', '#1a1a2e', '#0f2f1a', '#1a1a2e', '#0f0f1a']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.animatedBackground}
      />

      {/* Decorative Elements */}
      <View style={styles.decorativeContainer}>
        <View style={[styles.decorativeCircle, styles.circle1]} />
        <View style={[styles.decorativeCircle, styles.circle2]} />
        <View style={[styles.decorativeCircle, styles.circle3]} />
      </View>

      {/* Background Video (optional) - uncomment when you have a video file */}
      {/*
      {showVideo && (
        <Video
          ref={videoRef}
          source={require('@/assets/videos/welcome-bg.mp4')}
          style={styles.backgroundVideo}
          resizeMode={ResizeMode.COVER}
          shouldPlay
          isLooping
          isMuted
          onError={handleVideoError}
        />
      )}
      */}

      {/* Gradient Overlay */}
      <LinearGradient
        colors={['rgba(15, 15, 26, 0.3)', 'rgba(15, 15, 26, 0.6)', 'rgba(15, 15, 26, 0.95)']}
        style={styles.gradient}
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <Ionicons name="trending-up" size={56} color="#4ade80" />
          </View>
          <Text style={styles.logoText}>Hedgie</Text>
          <Text style={styles.tagline}>{t('welcome.tagline')}</Text>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <View style={styles.featureItem}>
            <Ionicons name="copy-outline" size={24} color="#4ade80" />
            <Text style={styles.featureText}>{t('welcome.feature1')}</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="sync-outline" size={24} color="#4ade80" />
            <Text style={styles.featureText}>{t('welcome.feature2')}</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="shield-checkmark-outline" size={24} color="#4ade80" />
            <Text style={styles.featureText}>{t('welcome.feature3')}</Text>
          </View>
        </View>

        {/* Buttons Section */}
        <View style={styles.buttonsSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>{t('welcome.createAccount')}</Text>
            <Ionicons name="arrow-forward" size={20} color="#000" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>{t('welcome.signIn')}</Text>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            {t('welcome.disclaimer')}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  animatedBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decorativeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decorativeCircle: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.1,
  },
  circle1: {
    width: 300,
    height: 300,
    backgroundColor: '#4ade80',
    top: -100,
    right: -100,
  },
  circle2: {
    width: 200,
    height: 200,
    backgroundColor: '#4ade80',
    top: height * 0.4,
    left: -100,
  },
  circle3: {
    width: 150,
    height: 150,
    backgroundColor: '#4ade80',
    bottom: 100,
    right: -50,
  },
  // backgroundVideo: {
  //   position: 'absolute',
  //   top: 0,
  //   left: 0,
  //   width: '100%',
  //   height: '100%',
  // },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 40,
  },
  logoContainer: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  logoText: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 18,
    color: '#4ade80',
    marginTop: 8,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  featuresSection: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(26, 26, 46, 0.6)',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.1)',
  },
  featureText: {
    fontSize: 15,
    color: '#e5e7eb',
    flex: 1,
  },
  buttonsSection: {
    width: '100%',
  },
  primaryButton: {
    backgroundColor: '#4ade80',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(74, 222, 128, 0.5)',
  },
  secondaryButtonText: {
    color: '#4ade80',
    fontSize: 18,
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
