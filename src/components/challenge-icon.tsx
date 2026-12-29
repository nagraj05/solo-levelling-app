import {
  BookOpen,
  Dumbbell,
  Droplets,
  HeartPulse,
  Sunrise,
  Target,
  type LucideProps,
} from 'lucide-react-native';

const icons = {
  sunrise: Sunrise,
  dumbbell: Dumbbell,
  book: BookOpen,
  droplets: Droplets,
  target: Target,
  heart: HeartPulse,
};

export const challengeIconOptions = Object.keys(icons) as (keyof typeof icons)[];

export function ChallengeIcon({ name, ...props }: LucideProps & { name: string }) {
  const Icon = icons[name as keyof typeof icons] ?? Target;
  return <Icon {...props} />;
}
