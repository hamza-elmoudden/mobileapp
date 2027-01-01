import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { Style } from '@/api/types';
import { OutfitCard } from '@/components/outfit/OutfitCard';
import { BodyCard } from '@/components/profile/BodyCard';
import { PhotoSlot } from '@/components/profile/PhotoSlot';
import { StylePicker } from '@/components/profile/StylePicker';
import { Button } from '@/components/ui/Button';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { useGenerate } from '@/hooks/useOutfits';
import { useAnalyzeProfile, useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { useAllItems } from '@/hooks/useWardrobe';
import { useAuthStore } from '@/stores/authStore';
import { showError } from '@/utils/errors';
import { successHaptic } from '@/utils/haptics';
import { useI18n } from '@/utils/i18n';

const MIN_ITEMS = 5;

export default function Onboarding() {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const finish = useAuthStore((s) => s.finishOnboarding);
  const profile = useProfile();
  const update = useUpdateProfile();
  const analyze = useAnalyzeProfile();
  const items = useAllItems();
  const generate = useGenerate();
  const [styles, setStyles] = useState<Style[] | null>(null);

  const account = profile.data;
  const p = account?.profile;
  const bodyReady = !!(p?.height && p.faceShape && p.skinTone && p.bodyShape);
  const count = items.data?.length ?? 0;
  const chosen = styles ?? p?.preferredStyles ?? [];
  const next = () => setStep((s) => s + 1);

  const createOutfits = () =>
    generate.mutate({ occasion: 'DAILY', count: 3, ...(chosen[0] && { style: chosen[0] }) }, { onSuccess: successHaptic, onError: showError });

  const saveStyles = () => update.mutate({ preferredStyles: chosen }, { onSuccess: () => { next(); createOutfits(); } });

  return (
    <Screen topInset className="gap-4 p-6">
      <View className="flex-row gap-1" accessibilityLabel={`${step + 1} / 5`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-border'}`} />
        ))}
      </View>

      <Animated.View key={step} entering={FadeIn} style={{ gap: 16 }}>
        {step === 0 ? (
          <>
            <Txt center className="py-6 text-[72px] leading-[88px]">🧥✨</Txt>
            <Txt variant="title" center>{t('welcomeTitle')}</Txt>
            <Txt center className="text-dim">{t('welcomeBody')}</Txt>
            <Button title={t('start')} onPress={next} />
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Txt variant="title">{t('bodyStepTitle')}</Txt>
            <Txt className="text-dim">{t('bodyStepBody')}</Txt>
            <View className="flex-row gap-3">
              <PhotoSlot type="face" exists={!!account?.facePhotoUrl} version={profile.dataUpdatedAt} />
              <PhotoSlot type="body" exists={!!account?.bodyPhotoUrl} version={profile.dataUpdatedAt} />
            </View>
            <Button
              title={analyze.isPending ? t('analyzing') : t('analyzeMe')}
              variant="secondary"
              loading={analyze.isPending}
              disabled={!account?.facePhotoUrl && !account?.bodyPhotoUrl}
              onPress={() => analyze.mutate(undefined, { onSuccess: successHaptic })}
            />
            {analyze.isSuccess ? <Txt variant="label" center className="text-success">{t('analyzed')}</Txt> : null}
            {!bodyReady ? <Txt variant="caption">{t('fillManually')}</Txt> : null}
            <BodyCard profile={p ?? null} startEditing saving={update.isPending} onSave={(dto, done) => update.mutate(dto, { onSuccess: done })} />
            <Button title={t('next')} disabled={!bodyReady} onPress={next} />
            <Button title={t('skip')} variant="ghost" onPress={next} />
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Txt variant="title">{t('itemsStepTitle')}</Txt>
            <Txt className="text-dim">{t('itemsStepBody', { n: MIN_ITEMS })}</Txt>
            <Txt variant="heading" center>{t('itemsProgress', { count: Math.min(count, MIN_ITEMS), n: MIN_ITEMS })}</Txt>
            <View className="flex-row flex-wrap gap-2">
              {items.data?.map((i) => <RemoteImage key={i.id} path={i.imageUrl} style={{ width: 72, height: 72 }} />)}
            </View>
            <Button title={t('addItem')} variant="secondary" onPress={() => router.push('/wardrobe/add')} />
            <Button title={t('next')} disabled={count < MIN_ITEMS} onPress={next} />
            <Button title={t('skip')} variant="ghost" onPress={next} />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Txt variant="title">{t('stylesStepTitle')}</Txt>
            <StylePicker value={chosen} onChange={setStyles} />
            <Button title={t('createFirst')} loading={update.isPending} onPress={saveStyles} />
          </>
        ) : null}

        {step === 4 ? (
          <>
            {generate.isPending ? (
              <Button title={t('generatingAuto')} loading />
            ) : generate.data ? (
              <>
                <Txt variant="title" center>{t('finishTitle')}</Txt>
                {generate.data.map((o) => <OutfitCard key={o.id} outfit={o} onPress={() => {}} />)}
              </>
            ) : (
              <>
                <Txt center className="text-dim">{t('finishEmpty')}</Txt>
                <Button title={t('retry')} variant="secondary" onPress={createOutfits} />
                <Button title={t('back')} variant="ghost" onPress={() => setStep(bodyReady ? 2 : 1)} />
              </>
            )}
            <Button title={t('enterApp')} disabled={generate.isPending} onPress={() => void finish()} />
          </>
        ) : null}
      </Animated.View>
    </Screen>
  );
}
