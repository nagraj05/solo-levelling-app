import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Rows of exactly seven equal cells. Percentage widths can round up and wrap after six. */
export function WeekGrid({ count, renderCell }: { count: number; renderCell: (index: number) => ReactNode }) {
  return (
    <View className="gap-1.5">
      {Array.from({ length: Math.ceil(count / 7) }, (_, row) => (
        <View key={row} className="flex-row gap-1.5">
          {Array.from({ length: 7 }, (_, column) => {
            const index = row * 7 + column;
            return (
              <View key={column} className="flex-1">
                {index < count ? renderCell(index) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
