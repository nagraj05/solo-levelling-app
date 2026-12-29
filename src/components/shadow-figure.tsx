import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { palette } from '@/constants/palette';

/** Original hooded shadow with glowing eyes. */
export function ShadowFigure({ size = 96, color = palette.shadow }: { size?: number; color?: string }) {
  const gradient = `shadow-${color.replace('#', '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.55} />
          <Stop offset="0.55" stopColor={palette.accent} stopOpacity={0.3} />
          <Stop offset="1" stopColor={palette.accent} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d="M50 6 C35 12 28 26 28 41 C28 49 25 55 16 60 C8 65 5 78 3 98 L97 98 C95 78 92 65 84 60 C75 55 72 49 72 41 C72 26 65 12 50 6 Z"
        fill={`url(#${gradient})`}
        stroke={color}
        strokeOpacity={0.75}
        strokeWidth={1.5}
      />
      <Path d="M50 19 C40 24 36 33 37 44 C38 54 44 60 50 63 C56 60 62 54 63 44 C64 33 60 24 50 19 Z" fill={palette.canvas} />
      <Ellipse cx={50} cy={43} rx={13} ry={5} fill={color} opacity={0.2} />
      <Path d="M40 40 L48 44 L41 45 Z M60 40 L52 44 L59 45 Z" fill={color} />
    </Svg>
  );
}
