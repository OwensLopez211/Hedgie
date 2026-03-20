import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  // This screen shows briefly while auth state is being determined
  // The _layout.tsx will redirect based on auth state
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f0f1a' }}>
      <ActivityIndicator size="large" color="#4ade80" />
    </View>
  );
}
