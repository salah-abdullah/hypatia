package io.ionic.starter;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import android.content.Intent;
import android.app.PendingIntent;
import android.content.ComponentName;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Random;

public class VocabularyWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_REFRESH = "io.ionic.starter.ACTION_REFRESH";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        // Iterate through all instances of the widget placed on the home screen
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        
        if (Intent.ACTION_USER_PRESENT.equals(action) || ACTION_REFRESH.equals(action)) {
            
            if (ACTION_REFRESH.equals(action)) {
                // Try to pick a new random card from the widget_pool
                SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
                String poolStr = prefs.getString("widget_pool", "[]");
                try {
                    JSONArray pool = new JSONArray(poolStr);
                    if (pool.length() > 0) {
                        int randomIndex = new Random().nextInt(pool.length());
                        JSONObject card = pool.getJSONObject(randomIndex);
                        
                        // Save the newly picked card so it persists
                        SharedPreferences.Editor editor = prefs.edit();
                        editor.putString("widget_word", card.optString("f", ""));
                        editor.putString("widget_definition", card.optString("b", ""));
                        editor.apply();
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
            ComponentName thisWidget = new ComponentName(context, VocabularyWidgetProvider.class);
            int[] appWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget);
            onUpdate(context, appWidgetManager, appWidgetIds);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        // Read data saved by Capacitor Preferences
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        
        // Get the values
        String word = prefs.getString("widget_word", "Hypatia");
        String definition = prefs.getString("widget_definition", "Open the app to start learning!");

        // Construct the RemoteViews object
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_vocabulary);
        views.setTextViewText(R.id.widget_word_text, word);
        views.setTextViewText(R.id.widget_definition_text, definition);

        // Intent to launch the app when clicking settings
        Intent settingsIntent = new Intent(context, MainActivity.class);
        PendingIntent settingsPendingIntent = PendingIntent.getActivity(context, 0, settingsIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_settings, settingsPendingIntent);

        // Intent for refreshing natively
        Intent refreshIntent = new Intent(context, VocabularyWidgetProvider.class);
        refreshIntent.setAction(ACTION_REFRESH);
        PendingIntent refreshPendingIntent = PendingIntent.getBroadcast(context, 1, refreshIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_refresh, refreshPendingIntent);

        // Intent to launch the app when clicking the text container
        Intent containerIntent = new Intent(context, MainActivity.class);
        PendingIntent containerPendingIntent = PendingIntent.getActivity(context, 2, containerIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_container, containerPendingIntent);

        // Instruct the widget manager to update the widget
        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
