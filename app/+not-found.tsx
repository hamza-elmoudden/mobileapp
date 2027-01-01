import { router } from 'expo-router';
import { View } from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/utils/i18n';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState emoji="🧭" title={t('notFound')} actionLabel={t('goHome')} onAction={() => router.replace('/')} />
    </View>
  );
}
