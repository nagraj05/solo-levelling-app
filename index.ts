import 'expo-router/entry';

import { Platform } from 'react-native';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import { widgetTask } from '@/widgets/widget-task';

// Registered here, outside any screen, because Android also draws widgets while the app is closed.
if (Platform.OS === 'android') registerWidgetTaskHandler(widgetTask);
