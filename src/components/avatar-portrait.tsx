import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { getAvatar } from '@/lib/avatars';

export function AvatarPortrait({ id, size, dim = false }: { id: string; size: number; dim?: boolean }) {
  const avatar = getAvatar(id);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={avatar.name}
      style={{
        width: size,
        height: size,
        borderWidth: 1,
        borderColor: dim ? `${avatar.color}55` : avatar.color,
        overflow: 'hidden',
      }}>
      <SvgXml xml={avatar.xml} width={size - 2} height={size - 2} />
    </View>
  );
}
