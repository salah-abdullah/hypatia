package io.ionic.starter;

import android.content.Intent;
import android.widget.RemoteViewsService;

/**
 * Service that provides row data for the definition ListView inside the widget.
 *
 * Widgets run in a separate process, so a standard Adapter cannot cross that boundary.
 * Android's solution is RemoteViewsService: the system binds to this service and calls
 * onGetViewFactory(), which returns a VocabularyWidgetFactory to supply the list rows.
 *
 * Declared in AndroidManifest.xml with BIND_REMOTEVIEWS so only the system can bind to it.
 */
public class VocabularyWidgetService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new VocabularyWidgetFactory(this.getApplicationContext(), intent);
    }
}
