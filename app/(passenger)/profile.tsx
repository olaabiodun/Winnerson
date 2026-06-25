import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { COLORS } from '../../constants/theme';
import { ProfileTemplate, ProfileSection } from '@/components/ProfileTemplate';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';

export default function PassengerProfile() {
  const router = useRouter();
  const { userName, role, logout, myTickets } = useApp();
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);

  const spent = myTickets.reduce((sum, t) => sum + t.route.price, 0);

  const sections: ProfileSection[] = [
    {
      title: "Account",
      items: [
        { 
          icon: "account-edit", 
          title: "Personal Information", 
          sub: "Update your name",
          onPress: () => router.push('/edit-profile' as any)
        },
        { 
          icon: "credit-card-outline", 
          title: "Payment Methods", 
          sub: "Cards, Winnerson Wallet",
          onPress: () => router.push('/payment-methods' as any)
        },
        { 
          icon: "map-marker-outline", 
          title: "Saved Routes", 
          sub: "Frequent destinations",
          onPress: () => router.push('/saved-routes' as any)
        },
      ]
    },
    {
      title: "Preferences",
      items: [
        { icon: "bell-outline", title: "Notifications", sub: "Trip alerts, promotions" },
        { 
          icon: "lock-outline", 
          title: "Change Password", 
          sub: "Update your security",
          onPress: () => router.push('/change-password' as any)
        },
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
        title="My Account"
        user={{
          name: userName || 'Guest Passenger',
          email: userName ? `${userName.toLowerCase().replace(/\s/g, '')}@winnerson.com` : 'Passenger Account',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop'
        }}
        stats={[
          { label: "Trips", value: myTickets.length },
          { label: "Active", value: myTickets.filter(t => t.status === 'active').length },
          { label: "Spent", value: `₦${(spent / 1000).toFixed(1)}k` }
        ]}
        sections={sections}
        footer={`Winnerson Network v1.0 • ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Passenger'}`}
        onSwitchRole={() => setShowAppSwitcher(true)}
      />

      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="passenger" 
      />
    </View>
  );
}

