package io.ionic.starter;

import android.content.Intent;
import android.widget.RemoteViewsService;

public class VocabularyWidgetService extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new VocabularyWidgetFactory(this.getApplicationContext(), intent);
    }
}
