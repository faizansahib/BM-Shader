// src/screens/SettingsScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const SettingsScreen = () => {
  const theme = useTheme();
  const { isDarkMode, toggleTheme } = useTheme();

  const settingsSections = [
    {
      title: 'General',
      items: [
        {
          icon: 'notifications',
          title: 'Notifications',
          description: 'VPN connection alerts',
          type: 'switch',
          value: true,
        },
        {
          icon: 'flash',
          title: 'Auto-connect',
          description: 'Connect automatically on WiFi',
          type: 'switch',
          value: false,
        },
        {
          icon: 'cellular',
          title: 'Kill Switch',
          description: 'Block all traffic if VPN disconnects',
          type: 'switch',
          value: true,
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: 'moon',
          title: 'Dark Mode',
          description: 'Toggle dark theme',
          type: 'switch',
          value: isDarkMode,
          onToggle: toggleTheme,
        },
        {
          icon: 'language',
          title: 'Language',
          description: 'English',
          type: 'link',
          value: 'English',
        },
        {
          icon: 'speedometer',
          title: 'Protocol',
          description: 'WireGuard (Recommended)',
          type: 'link',
          value: 'WireGuard',
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          icon: 'person',
          title: 'Account Settings',
          description: 'Manage your subscription',
          type: 'link',
        },
        {
          icon: 'shield-checkmark',
          title: 'Privacy Policy',
          description: 'Read our privacy policy',
          type: 'link',
        },
        {
          icon: 'document-text',
          title: 'Terms of Service',
          description: 'Read our terms of service',
          type: 'link',
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle',
          title: 'Help & Support',
          description: 'Get help with VPNShield',
          type: 'link',
        },
        {
          icon: 'star',
          title: 'Rate App',
          description: 'Rate us on App Store',
          type: 'link',
        },
        {
          icon: 'share-social',
          title: 'Share App',
          description: 'Share with friends',
          type: 'link',
        },
      ],
    },
  ];

  const handleLinkPress = (item) => {
    if (item.title === 'Rate App') {
      // App Store link (replace with actual link)
      Linking.openURL('https://apps.apple.com/app/idYOUR_APP_ID');
    } else if (item.title === 'Share App') {
      // Implement share functionality
    }
  };

  return (
    <ScrollView style={styles(theme).container}>
      <View style={styles(theme).header}>
        <View style={styles(theme).profileContainer}>
          <View style={styles(theme).avatar}>
            <Ionicons name="person" size={40} color={theme.colors.primary} />
          </View>
          <View style={styles(theme).profileInfo}>
            <Text style={styles(theme).profileName}>John Doe</Text>
            <Text style={styles(theme).profileEmail}>john.doe@example.com</Text>
            <View style={styles(theme).planBadge}>
              <Ionicons name="diamond" size={12} color="#FFFFFF" />
              <Text style={styles(theme).planText}>PREMIUM</Text>
            </View>
          </View>
        </View>
      </View>

      {settingsSections.map((section, sectionIndex) => (
        <View key={sectionIndex} style={styles(theme).section}>
          <Text style={styles(theme).sectionTitle}>{section.title}</Text>
          <View style={styles(theme).sectionContent}>
            {section.items.map((item, itemIndex) => (
              <TouchableOpacity
                key={itemIndex}
                style={styles(theme).settingItem}
                onPress={() => item.type === 'link' && handleLinkPress(item)}
                disabled={item.type === 'switch'}
              >
                <View style={styles(theme).settingIconContainer}>
                  <Ionicons name={item.icon} size={24} color={theme.colors.primary} />
                </View>
                <View style={styles(theme).settingInfo}>
                  <Text style={styles(theme).settingTitle}>{item.title}</Text>
                  <Text style={styles(theme).settingDescription}>{item.description}</Text>
                </View>
                {item.type === 'switch' ? (
                  <Switch
                    value={item.onToggle ? isDarkMode : item.value}
                    onValueChange={item.onToggle || (() => {})}
                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                ) : (
                  <View style={styles(theme).settingRight}>
                    {item.value && (
                      <Text style={styles(theme).settingValue}>{item.value}</Text>
                    )}
                    <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* App Info */}
      <View style={styles(theme).appInfo}>
        <Text style={styles(theme).appVersion}>VPNShield v2.1.0</Text>
        <Text style={styles(theme).appCopyright}>© 2024 VPNShield Inc.</Text>
      </View>
    </ScrollView>
  );
};

const styles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    marginLeft: theme.spacing.lg,
    flex: 1,
  },
  profileName: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  profileEmail: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: theme.spacing.sm,
    alignSelf: 'flex-start',
  },
  planText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  sectionContent: {
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.lg,
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingIconContainer: {
    width: 40,
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  settingTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    fontSize: 16,
  },
  settingDescription: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginRight: theme.spacing.sm,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  appVersion: {
    ...theme.typography.body,
    color: theme.colors.text,
  },
  appCopyright: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});

export default SettingsScreen;