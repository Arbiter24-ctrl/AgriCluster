import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'expo-router';

export default function EntryPoint() {
  const { role } = useAuth();

  if (role === 'farmer') {
    return <Redirect href="/(farmer)/home" />;
  }

  if (role === 'buyer') {
    return <Redirect href="/(buyer)/home" />;
  }

  return <Redirect href="/(auth)" />;
}
