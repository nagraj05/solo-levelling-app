import { Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

/** Hexagon crest with a rank or clear-grade letter. */
export function RankBadge({ letter, color, size = 64 }: { letter: string; color: string; size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Rank ${letter}`}
      style={{ width: size, height: size }}
      className="items-center justify-center">
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill={`${color}1F`} stroke={color} strokeWidth={3} />
        <Polygon points="50,13 82,31 82,69 50,87 18,69 18,31" fill="none" stroke={`${color}66`} strokeWidth={1.5} />
      </Svg>
      <Text
        allowFontScaling={false}
        className="font-display"
        style={{
          color,
          fontSize: size * 0.48,
          lineHeight: size * 0.58,
          // Room for the glow, which is clipped to the text box.
          padding: size * 0.18,
          textShadowColor: color,
          textShadowRadius: size * 0.16,
        }}>
        {letter}
      </Text>
    </View>
  );
}
