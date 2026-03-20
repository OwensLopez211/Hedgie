import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface FAQ {
  questionKey: string;
  answerKey: string;
}

const faqs: FAQ[] = [
  {
    questionKey: 'help.faqWhatIs',
    answerKey: 'help.faqWhatIsAnswer',
  },
  {
    questionKey: 'help.faqRealMoney',
    answerKey: 'help.faqRealMoneyAnswer',
  },
  {
    questionKey: 'help.faqHowWorks',
    answerKey: 'help.faqHowWorksAnswer',
  },
  {
    questionKey: 'help.faqDataSource',
    answerKey: 'help.faqDataSourceAnswer',
  },
  {
    questionKey: 'help.faqUpdateFrequency',
    answerKey: 'help.faqUpdateFrequencyAnswer',
  },
  {
    questionKey: 'help.faqCustomize',
    answerKey: 'help.faqCustomizeAnswer',
  },
];

interface ContactOption {
  icon: keyof typeof Ionicons.glyphMap;
  titleKey: string;
  subtitleKey?: string;
  subtitle?: string;
  action: () => void;
}

export default function HelpScreen() {
  const { t } = useTranslation();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const contactOptions: ContactOption[] = [
    {
      icon: 'mail-outline',
      titleKey: 'help.emailSupport',
      subtitle: 'support@hedgie.app',
      action: () => Linking.openURL('mailto:support@hedgie.app'),
    },
    {
      icon: 'logo-twitter',
      titleKey: 'help.contactUs',
      subtitle: '@HedgieApp',
      action: () => Linking.openURL('https://twitter.com/HedgieApp'),
    },
    {
      icon: 'document-text-outline',
      titleKey: 'help.termsOfService',
      subtitleKey: 'help.viewTerms',
      action: () => Linking.openURL('https://hedgie.app/terms'),
    },
    {
      icon: 'shield-checkmark-outline',
      titleKey: 'help.privacyPolicy',
      subtitleKey: 'help.privacyDesc',
      action: () => Linking.openURL('https://hedgie.app/privacy'),
    },
  ];

  function toggleFaq(index: number) {
    setExpandedFaq(expandedFaq === index ? null : index);
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: t('help.title'),
          headerStyle: { backgroundColor: '#0f0f1a' },
          headerTintColor: '#fff',
        }}
      />
      <ScrollView style={styles.container}>
        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('help.faq')}</Text>
          {faqs.map((faq, index) => (
            <TouchableOpacity
              key={index}
              style={styles.faqItem}
              onPress={() => toggleFaq(index)}
              activeOpacity={0.7}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{t(faq.questionKey)}</Text>
                <Ionicons
                  name={expandedFaq === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#6b7280"
                />
              </View>
              {expandedFaq === index && (
                <Text style={styles.faqAnswer}>{t(faq.answerKey)}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('help.contactUs')}</Text>
          {contactOptions.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactItem}
              onPress={option.action}
              activeOpacity={0.7}
            >
              <Ionicons name={option.icon} size={24} color="#6b7280" />
              <View style={styles.contactText}>
                <Text style={styles.contactTitle}>{t(option.titleKey)}</Text>
                <Text style={styles.contactSubtitle}>
                  {option.subtitleKey ? t(option.subtitleKey) : option.subtitle}
                </Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#6b7280" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Version Info */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Hedgie v0.1.0 (MVP)</Text>
          <Text style={styles.versionSubtext}>{t('help.paperTradingMode')}</Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  faqItem: {
    backgroundColor: '#1a1a2e',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    color: '#fff',
    fontSize: 15,
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    color: '#9ca3af',
    fontSize: 14,
    marginTop: 12,
    lineHeight: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  contactText: {
    flex: 1,
    marginLeft: 12,
  },
  contactTitle: {
    color: '#fff',
    fontSize: 15,
  },
  contactSubtitle: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  versionText: {
    color: '#6b7280',
    fontSize: 14,
  },
  versionSubtext: {
    color: '#4a4a5e',
    fontSize: 12,
    marginTop: 4,
  },
});
