import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { COLORS } from '../../constants/theme';
import { ProfileTemplate, ProfileSection } from '@/components/ProfileTemplate';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';

export default function ProfileScreen() {
  const router = useRouter();
  const { userName, role, logout, orders, user, myTickets } = useApp();
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);

  const sections: ProfileSection[] = [
    ...(role === 'passenger' || myTickets.length > 0 ? [{
      title: "Travel & Trips",
      items: [
        { 
          icon: "ticket-confirmation-outline", 
          title: "My Bus Tickets", 
          sub: "View your booked trips",
          onPress: () => router.push('/my-tickets' as any)
        },
      ]
    }] : []),
    {
      title: "Account Settings",
      items: [
        { 
          icon: "account-outline", 
          title: "Personal Information", 
          sub: "Name, email",
          onPress: () => router.push('/edit-profile' as any)
        },
        { 
          icon: "credit-card-outline", 
          title: "Payment Methods", 
          sub: "Manage your cards",
          onPress: () => router.push('/payment-methods' as any)
        },
      ]
    },
    {
      title: "Preferences",
      items: [
        { 
          icon: "bell-outline", 
          title: "Notifications", 
          sub: "Offers, order updates",
          onPress: () => router.push('/notifications' as any)
        },
        { 
          icon: "lock-outline", 
          title: "Change Password", 
          sub: "Secure your account",
          onPress: () => router.push('/change-password' as any)
        },
      ]
    },
    {
      items: [
        { 
          icon: "help-circle-outline", 
          title: "Help & Support",
          onPress: () => router.push('/help-center' as any)
        },
        { 
          icon: "logout-variant", 
          title: "Sign Out", 
          color: COLORS.red,
          onPress: async () => {
            await logout();
            router.replace('/welcome');
          }
        },
      ]
    }
  ];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ProfileTemplate
        title="Profile"
        user={{
          name: user.name || 'Guest User',
          email: user.email || 'guest@winnerson.com',
          avatar: user.avatar
        }}
        stats={[
          { label: "Orders", value: orders.length },
          ...(role === 'passenger' || myTickets.length > 0 ? [{ label: "Tickets", value: myTickets.length }] : []),
          { label: "Reviews", value: 0 }
        ]}
        sections={sections}
        footer={`Winnerson Network v1.0 • ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Guest'}`}
        onSwitchRole={() => setShowAppSwitcher(true)}
      />

      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="customer" 
      />
    </View>
  );
}

