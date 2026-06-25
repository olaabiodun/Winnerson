import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { useApp } from '@/contexts/AppContext';
import { COLORS } from '../../constants/theme';
import { ProfileTemplate, ProfileSection } from '@/components/ProfileTemplate';
import { AppSwitcherModal } from '@/components/AppSwitcherModal';

export default function DriverProfile() {
  const router = useRouter();
  const { userName, role, logout, myRoutes, user } = useApp();
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);

  const earnings = myRoutes
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + r.price * (r.seats - r.seatsLeft), 0);

  const sections: ProfileSection[] = [
    {
      title: "Trip Management",
      items: [
        { 
          icon: "routes", 
          title: "My Routes", 
          sub: "View and update your active trips",
          onPress: () => router.push('/(driver)/routes' as any)
        },
        { 
          icon: "plus-circle-outline", 
          title: "Schedule New Trip", 
          sub: "Post a new bus route",
          onPress: () => router.push('/add-route' as any)
        },
      ]
    },
    {
      title: "Account",
      items: [
        { 
          icon: "account-edit", 
          title: "Personal Info", 
          sub: "Update name & photo",
          onPress: () => router.push('/edit-profile' as any)
        },
        { 
          icon: "bus", 
          title: "Vehicle Details", 
          sub: user.vehicle ? `${user.vehicle.model} (${user.vehicle.plate})` : "Register your vehicle",
          onPress: () => router.push('/vehicle-details' as any)
        },
        { 
          icon: "bank", 
          title: "Payout Settings", 
          sub: "Bank account details",
          onPress: () => router.push('/payment-methods' as any)
        },
      ]
    },
    {
      title: "App",
      items: [
        { icon: "bell-outline", title: "Notifications", sub: "Trip alerts, bookings" },
        { 
          icon: "lock-outline", 
          title: "Change Password", 
          sub: "Update your security",
          onPress: () => router.push('/change-password' as any)
        },
        { 
          icon: "help-circle-outline", 
          title: "Support",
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
        title="Driver Profile"
        user={{
          name: userName || 'Driver Account',
          email: 'Verified Driver Account',
          avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&h=200&fit=crop'
        }}
        stats={[
          { label: "Routes", value: myRoutes.length },
          { label: "Rating", value: "4.9" },
          { label: "Earned", value: `₦${(earnings / 1000).toFixed(1)}k` }
        ]}
        sections={sections}
        footer={`Winnerson Network v1.0 • ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Driver'}`}
        onSwitchRole={() => setShowAppSwitcher(true)}
      />

      <AppSwitcherModal 
        visible={showAppSwitcher} 
        onClose={() => setShowAppSwitcher(false)} 
        currentRole="driver" 
      />
    </View>
  );
}

