import { Text, View } from 'react-native';

import { palette } from '@/constants/palette';

export function StepProgress({ steps, current }: { steps: string[]; current: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Step ${current + 1} of ${steps.length}, ${steps[current]}`}
      className="mb-5 flex-row gap-2">
      {steps.map((step, index) => {
        const reached = index <= current;
        return (
          <View key={step} className="flex-1">
            <View
              className="mb-1.5 h-1"
              style={{
                backgroundColor: reached ? palette.system : palette.line,
                boxShadow: index === current ? `0px 0px 10px ${palette.system}` : undefined,
              }}
            />
            <Text
              className="font-display text-sm uppercase tracking-[1.5px]"
              style={{ color: index === current ? palette.ink : palette.muted }}>
              {index + 1}. {step}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
