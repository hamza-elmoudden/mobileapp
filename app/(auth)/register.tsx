import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { GENDERS, type Gender } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ChipRow } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { GENDER_LABELS } from '@/constants/categories';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/utils/i18n';

export default function Register() {
  const { t, l } = useI18n();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const passwordOk = password.length >= 8 && password.length <= 72;

  const submit = () => {
    setSubmitted(true);
    if (name.trim() && emailOk && passwordOk && gender) {
      register.mutate({ name, email: email.trim(), password, gender });
    }
  };

  return (
    <Screen topInset className="gap-4 p-6">
      <Txt variant="title" className="py-4">{t('register')}</Txt>
      <Input label={t('name')} value={name} onChangeText={setName} autoComplete="name" maxLength={40} error={submitted && !name.trim() ? t('required') : undefined} />
      <Input label={t('email')} ltr value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" error={submitted && !emailOk ? t('invalidEmail') : undefined} />
      <Input label={t('password')} ltr value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" maxLength={72} error={submitted && !passwordOk ? t('shortPassword') : undefined} />
      <View className="gap-2">
        <Txt variant="caption">{t('gender')}</Txt>
        <ChipRow wrap options={GENDERS} labelOf={(g) => l(GENDER_LABELS[g])} selected={gender ? [gender] : []} onPress={setGender} />
        {submitted && !gender ? <Txt variant="caption" className="text-danger">{t('required')}</Txt> : null}
      </View>
      <Button title={t('register')} loading={register.isPending} onPress={submit} />
      <Button title={t('haveAccount')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
