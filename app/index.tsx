import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'expo-router';

export default function EntryPoint() {
  const { user } = useAuth();

  if (user) {
    return <Redirect href="/(app)/home" />;
  }

  return <Redirect href="/(auth)" />;
}
