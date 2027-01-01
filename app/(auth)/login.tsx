import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LanguagePicker } from '@/components/ui/LanguagePicker';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/utils/i18n';

export default function Login() {
  const { t } = useI18n();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());

  const submit = () => {
    setSubmitted(true);
    if (emailOk && password) login.mutate({ email: email.trim(), password });
  };

  return (
    <Screen topInset className="gap-4 p-6">
      <View className="items-center">
        <LanguagePicker />
      </View>
      <View className="items-center gap-2 py-8">
        <Txt center className="text-[56px] leading-[68px]">👗</Txt>
        <Txt variant="title" center>{t('appName')}</Txt>
      </View>
      <Input label={t('email')} ltr value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" error={submitted && !emailOk ? t('invalidEmail') : undefined} />
      <Input label={t('password')} ltr value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={submit} error={submitted && !password ? t('required') : undefined} />
      <Button title={t('login')} loading={login.isPending} onPress={submit} />
      {/* The backend has no OAuth endpoints yet. */}
      <Button title={`${t('google')} · ${t('soon')}`} variant="secondary" disabled icon={<Ionicons name="logo-google" size={18} color={colors.text} />} />
      <Button title={`${t('apple')} · ${t('soon')}`} variant="secondary" disabled icon={<Ionicons name="logo-apple" size={18} color={colors.text} />} />
      <Button title={t('noAccount')} variant="ghost" onPress={() => router.push('/register')} />
    </Screen>
  );
}
