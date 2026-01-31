// src/screens/ServerScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

const serverList = [
  { id: '1', country: 'United States', city: 'New York', flag: '🇺🇸', ping: '28ms', users: '1.2K', isPremium: false },
  { id: '2', country: 'United Kingdom', city: 'London', flag: '🇬🇧', ping: '32ms', users: '890', isPremium: false },
  { id: '3', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', ping: '45ms', users: '1.5K', isPremium: true },
  { id: '4', country: 'Germany', city: 'Frankfurt', flag: '🇩🇪', ping: '35ms', users: '950', isPremium: false },
  { id: '5', country: 'Singapore', city: 'Singapore', flag: '🇸🇬', ping: '65ms', users: '1.1K', isPremium: false },
  { id: '6', country: 'Australia', city: 'Sydney', flag: '🇦🇺', ping: '120ms', users: '720', isPremium: true },
  { id: '7', country: 'Canada', city: 'Toronto', flag: '🇨🇦', ping: '40ms', users: '680', isPremium: false },
  { id: '8', country: 'Netherlands', city: 'Amsterdam', flag: '🇳🇱', ping: '38ms', users: '820', isPremium: false },
];

const ServerScreen = () => {
  const theme = useTheme();
  const [selectedServer, setSelectedServer] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, premium, free

  const filteredServers = serverList.filter(server => {
    const matchesSearch = server.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         server.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || 
                         (filter === 'premium' && server.isPremium) ||
                         (filter === 'free' && !server.isPremium);
    return matchesSearch && matchesFilter;
  });

  const renderServerItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles(theme).serverItem,
        selectedServer === item.id && styles(theme).selectedServer
      ]}
      onPress={() => setSelectedServer(item.id)}
    >
      <View style={styles(theme).serverFlag}>
        <Text style={styles(theme).flagText}>{item.flag}</Text>
      </View>
      <View style={styles(theme).serverInfo}>
        <Text style={styles(theme).serverCountry}>{item.country}</Text>
        <Text style={styles(theme).serverCity}>{item.city}</Text>
      </View>
      <View style={styles(theme).serverStats}>
        <View style={styles(theme).pingContainer}>
          <Ionicons name="speedometer" size={14} color={theme.colors.textSecondary} />
          <Text style={styles(theme).pingText}>{item.ping}</Text>
        </View>
        <Text style={styles(theme).usersText}>{item.users} users</Text>
      </View>
      {item.isPremium && (
        <View style={styles(theme).premiumBadge}>
          <Ionicons name="diamond" size={12} color="#FFFFFF" />
          <Text style={styles(theme).premiumText}>PREMIUM</Text>
        </View>
      )}
      {selectedServer === item.id && (
        <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles(theme).container}>
      {/* Search Bar */}
      <View style={styles(theme).searchContainer}>
        <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={styles(theme).searchInput}
          placeholder="Search servers..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles(theme).filterContainer}
      >
        {['all', 'premium', 'free', 'fastest', 'nearest'].map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles(theme).filterButton,
              filter === filterType && styles(theme).filterButtonActive
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Text style={[
              styles(theme).filterButtonText,
              filter === filterType && styles(theme).filterButtonTextActive
            ]}>
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Server List */}
      <FlatList
        data={filteredServers}
        renderItem={renderServerItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles(theme).listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Connect Button */}
      <View style={styles(theme).footer}>
        <TouchableOpacity style={styles(theme).connectButton}>
          <LinearGradient
            colors={['#6366F1', '#818CF8']}
            style={styles(theme).connectButtonGradient}
          >
            <Ionicons name="flash" size={20} color="#FFFFFF" />
            <Text style={styles(theme).connectButtonText}>
              Connect to Server
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
    fontSize: 16,
  },
  filterContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginVertical: theme.spacing.md,
  },
  filterButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    marginRight: theme.spacing.sm,
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterButtonText: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  serverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedServer: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  serverFlag: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagText: {
    fontSize: 24,
  },
  serverInfo: {
    flex: 1,
    marginLeft: theme.spacing.lg,
  },
  serverCountry: {
    ...theme.typography.h3,
    color: theme.colors.text,
    fontSize: 16,
  },
  serverCity: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  serverStats: {
    alignItems: 'flex-end',
  },
  pingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pingText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  usersText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: theme.spacing.sm,
  },
  premiumText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  footer: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  connectButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  connectButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: theme.spacing.sm,
  },
});

export default ServerScreen;