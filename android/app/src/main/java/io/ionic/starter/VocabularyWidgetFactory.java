package io.ionic.starter;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

/**
 * Supplies row views for the definition ListView inside the home-screen widget.
 *
 * Because widgets run in a separate process, standard Adapters cannot be used.
 * RemoteViewsFactory is Android's cross-process equivalent: the system calls
 * onDataSetChanged() to reload data, then getViewAt() for each individual row.
 *
 * The Vue app stores the card back as a single string with paragraphs separated by
 * "\n\n" (e.g. a definition, a usage example, a translation). onDataSetChanged()
 * splits on that separator so each paragraph becomes its own scrollable list row.
 */
public class VocabularyWidgetFactory implements RemoteViewsService.RemoteViewsFactory {
    private Context context;
    /** Definition text split into paragraphs; each entry becomes one list row. */
    private String[] items = new String[0];

    public VocabularyWidgetFactory(Context context, Intent intent) {
        this.context = context;
    }

    @Override
    public void onCreate() {}

    /**
     * Reloads widget_definition from SharedPreferences and splits it into paragraphs.
     * Triggered by notifyAppWidgetViewDataChanged() in VocabularyWidgetProvider
     * whenever the user taps Next, Prev, or Reveal.
     */
    @Override
    public void onDataSetChanged() {
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        String definition = prefs.getString("widget_definition", "");
        if (definition != null && !definition.isEmpty()) {
            items = definition.split("\n\n");
        } else {
            items = new String[0];
        }
    }

    @Override
    public void onDestroy() {}

    @Override
    public int getCount() {
        return items.length;
    }

    /** Inflates widget_list_item and sets its text to the paragraph at this position. */
    @Override
    public RemoteViews getViewAt(int position) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_list_item);
        views.setTextViewText(R.id.widget_list_item_text, items[position]);
        return views;
    }

    /** Returns null to use the system default loading placeholder. */
    @Override
    public RemoteViews getLoadingView() { return null; }

    @Override
    public int getViewTypeCount() { return 1; }

    @Override
    public long getItemId(int position) { return position; }

    @Override
    public boolean hasStableIds() { return true; }
}
