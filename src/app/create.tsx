import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ArrowRight, Bell, CalendarDays, ChevronDown } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { BackHandler, Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { CalendarPicker } from '@/components/calendar-picker';
import { ChallengeIcon, challengeIconOptions } from '@/components/challenge-icon';
import { ClockPicker } from '@/components/clock-picker';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StepProgress } from '@/components/step-progress';
import { SystemPanel } from '@/components/system-panel';
import { palette } from '@/constants/palette';
import { formatLongDate, toDateKey } from '@/lib/date';
import { formatTime } from '@/lib/time';
import { useChallengeStore } from '@/store/challenge-store';
import { useReminderStore } from '@/store/reminder-store';
import { useSettingsStore } from '@/store/settings-store';

const colors = ['#7C5CFC', '#35C5F0', '#37D67A', '#FFB84D', '#FF6262', '#EC6AD0'];

const schema = z.object({
  name: z.string().trim().min(2, 'Name your quest.'),
  description: z.string().trim().max(160, 'Keep the description under 160 characters.'),
  reason: z.string().trim().min(3, 'Write a reason you can return to.'),
  icon: z.string(),
  color: z.string(),
  startDate: z.string(),
  targetType: z.enum(['binary', 'numeric']),
  targetValue: z.string().refine((value) => Number(value) > 0, 'Target must be greater than zero.'),
  targetUnit: z.string(),
  reminderTime: z.string(),
});

type FormValues = z.infer<typeof schema>;

/** Fields checked before leaving each step. */
const steps: { label: string; title: string; fields: (keyof FormValues)[] }[] = [
  { label: 'Quest', title: 'The quest', fields: ['name', 'description'] },
  { label: 'Terms', title: 'The terms', fields: ['startDate', 'targetValue'] },
  { label: 'Oath', title: 'Your oath', fields: ['reason'] },
];

function FieldLabel({ children }: { children: string }) {
  return <Text className="mb-2 font-display text-base uppercase tracking-[1.5px] text-system">{children}</Text>;
}

function ErrorText({ message }: { message?: string }) {
  return message ? <Text className="mt-1.5 font-label text-base text-danger">{message}</Text> : null;
}

export default function CreateChallengeScreen() {
  const db = useSQLiteContext();
  const createChallenge = useChallengeStore((state) => state.createChallenge);
  const [step, setStep] = useState(0);
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      reason: '',
      icon: 'target',
      color: colors[0],
      startDate: toDateKey(),
      targetType: 'binary',
      targetValue: '1',
      targetUnit: 'times',
      reminderTime: '08:00',
    },
  });

  const startDate = useWatch({ control, name: 'startDate' });
  const reminderTime = useWatch({ control, name: 'reminderTime' });
  const targetType = useWatch({ control, name: 'targetType' });
  const selectedIcon = useWatch({ control, name: 'icon' });
  const selectedColor = useWatch({ control, name: 'color' });

  // The phone's back button returns to the previous step before it leaves the screen.
  useEffect(() => {
    if (step === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  async function goNext() {
    if (!(await trigger(steps[step].fields))) return;
    Keyboard.dismiss();
    setStep(step + 1);
  }

  const onSubmit = handleSubmit(async (values) => {
    const id = await createChallenge(db, {
      ...values,
      targetValue: values.targetType === 'binary' ? 1 : Number(values.targetValue),
      targetUnit: values.targetType === 'binary' ? 'completion' : values.targetUnit.trim(),
    });
    router.replace(`/challenge/${id}`);
    if (useSettingsStore.getState().reminders) {
      useReminderStore
        .getState()
        .ask()
        .catch((error) => console.warn('Could not ask to send reminders', error));
    }
  });

  return (
    <Screen
      back
      onBack={step > 0 ? () => setStep(step - 1) : undefined}
      scrollKey={step}
      eyebrow="New gate"
      title={steps[step].title}>
      <StepProgress steps={steps.map((item) => item.label)} current={step} />

      {step === 0 ? (
        <SystemPanel className="mb-6" label="The quest" glow>
          <View className="mb-5">
            <FieldLabel>Habit name</FieldLabel>
            <Controller
              control={control}
              name="name"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Read every day"
                  placeholderTextColor="#6F879E"
                  className="border border-line bg-canvas px-4 py-3.5 text-base font-semibold text-ink"
                />
              )}
            />
            <ErrorText message={errors.name?.message} />
          </View>

          <View className="mb-5">
            <FieldLabel>Description</FieldLabel>
            <Controller
              control={control}
              name="description"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  placeholder="What will you do each day?"
                  placeholderTextColor="#6F879E"
                  textAlignVertical="top"
                  className="min-h-24 border border-line bg-canvas px-4 py-3.5 text-base text-ink"
                />
              )}
            />
            <ErrorText message={errors.description?.message} />
          </View>

          <View className="mb-5">
            <FieldLabel>Icon</FieldLabel>
            <View className="flex-row flex-wrap gap-2.5">
              {challengeIconOptions.map((icon) => (
                <Pressable
                  key={icon}
                  accessibilityRole="button"
                  accessibilityLabel={`${icon} icon`}
                  accessibilityState={{ selected: selectedIcon === icon }}
                  onPress={() => setValue('icon', icon)}
                  className={`h-12 w-12 items-center justify-center border ${
                    selectedIcon === icon ? 'border-system bg-system/15' : 'border-line bg-canvas'
                  }`}>
                  <ChallengeIcon name={icon} size={22} color={selectedIcon === icon ? palette.system : palette.muted} />
                </Pressable>
              ))}
            </View>
          </View>

          <View className="mb-5">
            <FieldLabel>Color</FieldLabel>
            <View className="flex-row gap-3">
              {colors.map((color) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${color}`}
                  accessibilityState={{ selected: selectedColor === color }}
                  hitSlop={4}
                  key={color}
                  onPress={() => setValue('color', color)}
                  className={`h-10 w-10 border-2 ${selectedColor === color ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: color, transform: [{ scale: selectedColor === color ? 0.78 : 0.62 }, { rotate: '45deg' }] }}
                />
              ))}
            </View>
          </View>
        </SystemPanel>
      ) : null}

      {step === 1 ? (
        <SystemPanel className="mb-6" label="The terms" glow>
          <View className="mb-5">
            <FieldLabel>Start date</FieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Start date, ${formatLongDate(startDate)}`}
              onPress={() => setShowDate(true)}
              className="flex-row items-center border border-line bg-canvas p-4">
              <CalendarDays color={palette.system} size={20} />
              <Text className="ml-3 flex-1 font-display text-lg text-ink">{formatLongDate(startDate)}</Text>
              <ChevronDown color={palette.muted} size={19} />
            </Pressable>
            {showDate ? (
              <CalendarPicker
                value={startDate}
                min={toDateKey()}
                onCancel={() => setShowDate(false)}
                onSet={(date) => {
                  setValue('startDate', date, { shouldValidate: true });
                  setShowDate(false);
                }}
              />
            ) : null}
          </View>

          <View className="mb-5">
            <FieldLabel>Daily target</FieldLabel>
            <View className="mb-3 flex-row border border-line bg-canvas p-1">
              {(['binary', 'numeric'] as const).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => {
                    setValue('targetType', type);
                    // The number is hidden for this type, so a bad one must not block the form.
                    if (type === 'binary') setValue('targetValue', '1', { shouldValidate: true });
                  }}
                  className={`flex-1 border py-3 ${targetType === type ? 'border-system bg-system/15' : 'border-transparent'}`}>
                  <Text className={`text-center font-display text-base ${targetType === type ? 'text-ink' : 'text-muted'}`}>
                    {type === 'binary' ? 'Done / not done' : 'Measurable'}
                  </Text>
                </Pressable>
              ))}
            </View>
            {targetType === 'numeric' ? (
              <View className="flex-row gap-3">
                <Controller
                  control={control}
                  name="targetValue"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      keyboardType="decimal-pad"
                      placeholder="20"
                      placeholderTextColor="#6F879E"
                      className="w-24 border border-line bg-canvas px-4 py-3.5 text-base font-semibold text-ink"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="targetUnit"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="minutes"
                      placeholderTextColor="#6F879E"
                      className="flex-1 border border-line bg-canvas px-4 py-3.5 text-base font-semibold text-ink"
                    />
                  )}
                />
              </View>
            ) : null}
            <ErrorText message={errors.targetValue?.message} />
          </View>
        </SystemPanel>
      ) : null}

      {step === 2 ? (
        <SystemPanel className="mb-6" tone="shadow" label="Your oath" glow>
          <View className="mb-5">
            <FieldLabel>Why am I doing this?</FieldLabel>
            <Controller
              control={control}
              name="reason"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  placeholder="The reason I won't negotiate with myself…"
                  placeholderTextColor="#6F879E"
                  textAlignVertical="top"
                  className="min-h-28 border border-line bg-canvas px-4 py-3.5 text-base text-ink"
                />
              )}
            />
            <ErrorText message={errors.reason?.message} />
          </View>

          <View>
            <FieldLabel>Daily reminder</FieldLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Daily reminder, ${formatTime(reminderTime)}`}
              onPress={() => setShowTime(true)}
              className="flex-row items-center border border-line bg-canvas p-4">
              <Bell color={palette.system} size={20} />
              <Text className="ml-3 flex-1 font-display text-lg text-ink">{formatTime(reminderTime)}</Text>
              <ChevronDown color={palette.muted} size={19} />
            </Pressable>
            {showTime ? (
              <ClockPicker
                value={reminderTime}
                onCancel={() => setShowTime(false)}
                onSet={(time) => {
                  setValue('reminderTime', time);
                  setShowTime(false);
                }}
              />
            ) : null}
          </View>
        </SystemPanel>
      ) : null}

      {step < steps.length - 1 ? (
        <PrimaryButton
          label="Continue"
          onPress={() => void goNext()}
          icon={<ArrowRight color="#FFFFFF" size={19} />}
        />
      ) : (
        <>
          <PrimaryButton label="Enter the dungeon" onPress={onSubmit} loading={isSubmitting} />
          <Text className="mt-4 text-center font-label text-base text-muted">
            Once a day passes, it cannot be edited or completed later.
          </Text>
        </>
      )}
    </Screen>
  );
}
