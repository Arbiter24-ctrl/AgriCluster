import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React from 'react';

interface TabLayoutProps {
  addScreenName: string;
}

export function createTabLayout(props: TabLayoutProps) {
  return function TabLayout() {
    const colorScheme = useColorScheme();

    return (
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
          headerShown: false,
        }}>
        <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color }) => <IconSymbol size={24} name="house.fill" color={color} /> }} />
        <Tabs.Screen name={props.addScreenName} options={{ title: 'Add', tabBarIcon: ({ color }) => <IconSymbol size={24} name="plus.circle.fill" color={color} /> }} />
        <Tabs.Screen name="matches" options={{ title: 'Matches', tabBarIcon: ({ color }) => <IconSymbol size={24} name="heart.fill" color={color} /> }} />
        <Tabs.Screen name="chats" options={{ title: 'Chats', tabBarIcon: ({ color }) => <IconSymbol size={24} name="bubble.left.and.bubble.right.fill" color={color} /> }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.fill" color={color} /> }} />
        <Tabs.Screen name="map" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="notifications" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="chat/[threadId]" options={{ tabBarButton: () => null }} />
      </Tabs>
    );
  };
}
