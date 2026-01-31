// src/screens/StatisticsScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const StatisticsScreen = () => {
  const theme = useTheme();

  const speedData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [65, 78, 85, 92, 88, 76, 95],
      color: (opacity = 1) => theme.colors.primary,
      strokeWidth: 2
    }]
  };

  const dataUsageData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      data: [20, 25, 22, 30, 28, 35],
      color: (opacity = 1) => theme.colors.secondary,
      strokeWidth: 2
    }]
  };

  const stats = [
    { title: 'Total Protected Time', value: '248h 32m', icon: 'time', color: '#6366F1' },
    { title: 'Threats Blocked', value: '1,248', icon: 'shield-checkmark', color: '#10B981' },
    { title: 'Data Saved', value: '3.8 GB', icon: 'save', color: '#F59E0B' },
    { title: 'Ads Blocked', value: '5,672', icon: 'eye-off', color: '#EF4444' },
  ];

  const recentActivities = [
    { time: '2 min ago', action: 'Connected to USA server', status: 'success' },
    { time: '15 min ago', action: 'Blocked phishing attempt', status: 'blocked' },
    { time: '1 hour ago', action: 'Disconnected from VPN', status: 'info' },
    { time: '3 hours ago', action: 'Updated server list', status: 'info' },
    { time: '5 hours ago', action: 'Blocked malware download', status: 'blocked' },
  ];

  return (
    <ScrollView style={styles(theme).container}>
      <View style={styles(theme).header}>
        <Text style={styles(theme).title}>Statistics</Text>
        <Text style={styles(theme).subtitle}>Your VPN usage and protection</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles(theme).statsGrid}>
        {stats.map((stat, index) => (
          <View key={index} style={styles(theme).statCard}>
            <View style={[styles(theme).statIconContainer, { backgroundColor: stat.color + '20' }]}>
              <Ionicons name={stat.icon} size={24} color={stat.color} />
            </View>
            <Text style={styles(theme).statValue}>{stat.value}</Text>
            <Text style={styles(theme).statTitle}>{stat.title}</Text>
          </View>
        ))}
      </View>

      {/* Speed Chart */}
      <View style={styles(theme).chartCard}>
        <Text style={styles(theme).chartTitle}>Connection Speed (Mbps)</Text>
        <LineChart
          data={speedData}
          width={width - 48}
          height={220}
          chartConfig={{
            backgroundColor: theme.colors.card,
            backgroundGradientFrom: theme.colors.card,
            backgroundGradientTo: theme.colors.card,
            decimalPlaces: 0,
            color: (opacity = 1) => theme.colors.primary,
            labelColor: (opacity = 1) => theme.colors.text,
            style: { borderRadius: 16 },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: theme.colors.primary
            }
          }}
          bezier
          style={styles(theme).chart}
        />
      </View>

      {/* Data Usage Chart */}
      <View style={styles(theme).chartCard}>
        <Text style={styles(theme).chartTitle}>Monthly Data Usage (GB)</Text>
        <LineChart
          data={dataUsageData}
          width={width - 48}
          height={220}
          chartConfig={{
            backgroundColor: theme.colors.card,
            backgroundGradientFrom: theme.colors.card,
            backgroundGradientTo: theme.colors.card,
            decimalPlaces: 0,
            color: (opacity = 1) => theme.colors.secondary,
            labelColor: (opacity = 1) => theme.colors.text,
            style: { borderRadius: 16 },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: theme.colors.secondary
            }
          }}
          bezier
          style={styles(theme).chart}
        />
      </View>

      {/* Recent Activity */}
      <View style={styles(theme).activityCard}>
        <Text style={styles(theme).activityTitle}>Recent Activity</Text>
        {recentActivities.map((activity, index) => (
          <View key={index} style={styles(theme).activityItem}>
            <View style={styles(theme).activityIconContainer}>
              <Ionicons 
                name={
                  activity.status === 'success' ? 'checkmark-circle' :
                  activity.status === 'blocked' ? 'shield-checkmark' :
                  'information-circle'
                } 
                size={20} 
                color={
                  activity.status === 'success' ? theme.colors.secondary :
                  activity.status === 'blocked' ? theme.colors.danger :
                  theme.colors.textSecondary
                } 
              />
            </View>
            <View style={styles(theme).activityInfo}>
              <Text style={styles(theme).activityAction}>{activity.action}</Text>
              <Text style={styles(theme).activityTime}>{activity.time}</Text>
            </View>
          </View>
        ))}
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
  title: {
    ...theme.typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: theme.spacing.lg,
  },
  statCard: {
    width: '50%',
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    ...theme.typography.h2,
    color: theme.colors.text,
    textAlign: 'center',
  },
  statTitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: 16,
  },
  chartTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  activityCard: {
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.lg,
    borderRadius: 16,
  },
  activityTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  activityIconContainer: {
    width: 40,
    alignItems: 'center',
  },
  activityInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  activityAction: {
    ...theme.typography.body,
    color: theme.colors.text,
  },
  activityTime: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
});

export default StatisticsScreen;