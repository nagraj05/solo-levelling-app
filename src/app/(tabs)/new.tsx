import { Redirect } from 'expo-router';

/** Holds the center slot of the tab bar. Its button opens the create screen instead of this one. */
export default function NewTab() {
  return <Redirect href="/create" />;
}
