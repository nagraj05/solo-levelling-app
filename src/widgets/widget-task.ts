import { openDatabaseAsync } from 'expo-sqlite';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { DATABASE_NAME } from '@/db/database';
import { loadWidgetData } from '@/widgets/update-widgets';
import { renderWidget, widgetNames } from '@/widgets/widgets';

/** Android calls this to draw a widget: when it is added or resized, and about every half hour. The app may be closed. */
export async function widgetTask({ widgetInfo, widgetAction, renderWidget: draw }: WidgetTaskHandlerProps) {
  const name = widgetNames.find((item) => item === widgetInfo.widgetName);
  if (!name || widgetAction === 'WIDGET_DELETED') return;

  try {
    // Its own connection, so closing it cannot close the app's.
    const db = await openDatabaseAsync(DATABASE_NAME, { useNewConnection: true });
    try {
      draw(renderWidget(name, widgetInfo, await loadWidgetData(db)));
    } finally {
      await db.closeAsync();
    }
  } catch (error) {
    console.warn('Could not draw the widget', error);
    // A new widget has no picture yet. An existing one keeps its last good picture.
    if (widgetAction === 'WIDGET_ADDED') draw(renderWidget(name, widgetInfo, null));
  }
}
