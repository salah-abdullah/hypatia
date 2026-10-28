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

/**
 * Home-screen widget that shows a vocabulary flashcard from the user's Hypatia deck.
 *
 * DATA BRIDGE
 * The Vue app writes card data via @capacitor/preferences, which maps to the
 * "CapacitorStorage" SharedPreferences file on Android. This class reads that same
 * file directly — no IPC required. Key names must stay in sync with WIDGET_KEYS in
 * src/constants.ts:
 *
 *   widget_word          – term shown on the card front
 *   widget_definition    – card back, paragraphs separated by "\n\n"
 *   widget_pool          – JSON array of all cards available to cycle through
 *   widget_current_index – index of the currently displayed card in the pool
 *   widget_is_revealed   – whether the definition is currently visible
 *   widget_views         – times this card has been seen (shown as "👁 N")
 *   widget_view_queue    – JSON array of {id, tId} events written while the app is
 *                          closed; drained by processWidgetViews() on next app launch
 *                          to update learnedCount and the study streak
 *
 * INTERACTION MODEL
 * Every button broadcasts one of the three custom actions back to this provider.
 * onReceive() mutates state in SharedPreferences, then calls onUpdate() to redraw.
 */
public class VocabularyWidgetProvider extends AppWidgetProvider {

    /** Sent when the user taps the Next button — advances widget_current_index forward. */
    public static final String ACTION_NEXT = "io.ionic.starter.ACTION_NEXT";
    /** Sent when the user taps the Prev button — moves widget_current_index backward. */
    public static final String ACTION_PREV = "io.ionic.starter.ACTION_PREV";
    /** Sent when the user taps Reveal — sets widget_is_revealed to true. */
    public static final String ACTION_REVEAL = "io.ionic.starter.ACTION_REVEAL";

    /**
     * Called by Android when the widget is placed on the home screen, and once per day
     * after that (configured in widget_vocabulary_info.xml). Redraws every instance.
     */
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    /**
     * Handles button taps and screen-unlock events.
     *
     *   ACTION_REVEAL  – marks widget_is_revealed = true and redraws.
     *   ACTION_NEXT/PREV – moves widget_current_index circularly through widget_pool,
     *                      saves the new card's word/definition/views to SharedPreferences,
     *                      appends a {id, tId} entry to widget_view_queue so the Vue app
     *                      can record the view on next launch, resets reveal, and redraws.
     *   ACTION_USER_PRESENT – redraws so the widget shows fresh data on screen unlock.
     */
    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        
        if (Intent.ACTION_USER_PRESENT.equals(action) || ACTION_NEXT.equals(action) || ACTION_PREV.equals(action) || ACTION_REVEAL.equals(action)) {
            
            SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            SharedPreferences.Editor editor = prefs.edit();

            if (ACTION_REVEAL.equals(action)) {
                // User tapped the reveal button
                editor.putBoolean("widget_is_revealed", true);
                editor.apply();
            } else if (ACTION_NEXT.equals(action) || ACTION_PREV.equals(action)) {
                // Try to pick the next/prev card from the widget_pool
                String poolStr = prefs.getString("widget_pool", "[]");
                try {
                    JSONArray pool = new JSONArray(poolStr);
                    if (pool.length() > 0) {
                        String indexStr;
                        int currentIndex = 0;
                        try {
                            indexStr = prefs.getString("widget_current_index", "0");
                            currentIndex = Integer.parseInt(indexStr);
                        } catch (ClassCastException cce) {
                            currentIndex = prefs.getInt("widget_current_index", 0);
                        }
                        
                        if (ACTION_NEXT.equals(action)) {
                            currentIndex = (currentIndex + 1) % pool.length();
                        } else {
                            currentIndex = (currentIndex - 1 + pool.length()) % pool.length();
                        }
                        
                        JSONObject card = pool.getJSONObject(currentIndex);
                        
                        // Queue the view for the web app to process
                        String cardId = card.optString("id", null);
                        String tId = card.optString("tId", null);
                        int views = card.optInt("v", 0);
                        if (cardId != null && tId != null) {
                            views++;
                            try {
                                card.put("v", views);
                                pool.put(currentIndex, card);
                                editor.putString("widget_pool", pool.toString());

                                String queueStr = prefs.getString("widget_view_queue", "[]");
                                JSONArray queue = new JSONArray(queueStr);
                                JSONObject viewEvent = new JSONObject();
                                viewEvent.put("id", cardId);
                                viewEvent.put("tId", tId);
                                queue.put(viewEvent);
                                editor.putString("widget_view_queue", queue.toString());
                            } catch (Exception ignored) {}
                        }
                        
                        // Save the newly picked card so it persists
                        editor.putString("widget_current_index", String.valueOf(currentIndex));
                        editor.putString("widget_word", card.optString("f", ""));
                        editor.putString("widget_definition", card.optString("b", ""));
                        editor.putString("widget_views", String.valueOf(views));
                        // Reset the reveal state when refreshing
                        editor.putBoolean("widget_is_revealed", false);
                        editor.apply();
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }

            AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
            ComponentName thisWidget = new ComponentName(context, VocabularyWidgetProvider.class);
            int[] appWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget);
            appWidgetManager.notifyAppWidgetViewDataChanged(appWidgetIds, R.id.widget_definition_list);
            onUpdate(context, appWidgetManager, appWidgetIds);
        }
    }

    /**
     * Builds the RemoteViews layout for one widget instance and pushes it to the home screen.
     *
     * Reads the current card state from SharedPreferences, shows or hides the definition
     * based on widget_is_revealed, then attaches a PendingIntent to each button:
     *
     *   App icon / card container → opens MainActivity
     *   Next / Prev buttons       → broadcast ACTION_NEXT / ACTION_PREV to this provider
     *   Reveal button             → broadcasts ACTION_REVEAL to this provider
     *
     * @param appWidgetId ID of the widget instance to update
     */
    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        
        // Get the values
        String word = prefs.getString("widget_word", "Hypatia");
        String definition = prefs.getString("widget_definition", "Open the app to start learning!");
        boolean isRevealed = prefs.getBoolean("widget_is_revealed", false);
        String viewsStr = prefs.getString("widget_views", "0");

        // Construct the RemoteViews object
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_vocabulary);
        views.setTextViewText(R.id.widget_word_text, word);
        views.setTextViewText(R.id.widget_view_count, viewsStr);

        // Set up the intent that starts the VocabularyWidgetService, which will
        // provide the views for this collection.
        Intent intent = new Intent(context, VocabularyWidgetService.class);
        views.setRemoteAdapter(R.id.widget_definition_list, intent);
        views.setTextViewText(R.id.widget_view_count, viewsStr);

        // Toggle visibility based on reveal state
        if (isRevealed) {
            views.setViewVisibility(R.id.widget_definition_container, android.view.View.VISIBLE);
            views.setViewVisibility(R.id.widget_reveal_overlay, android.view.View.GONE);
            views.setViewVisibility(R.id.widget_btn_reveal, android.view.View.GONE);
        } else {
            views.setViewVisibility(R.id.widget_definition_container, android.view.View.GONE);
            views.setViewVisibility(R.id.widget_reveal_overlay, android.view.View.VISIBLE);
            views.setViewVisibility(R.id.widget_btn_reveal, android.view.View.VISIBLE);
        }

        // Intent to launch the app when clicking settings
        Intent settingsIntent = new Intent(context, MainActivity.class);
        PendingIntent settingsPendingIntent = PendingIntent.getActivity(context, 0, settingsIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_settings, settingsPendingIntent);

        // Intent for next natively
        Intent nextIntent = new Intent(context, VocabularyWidgetProvider.class);
        nextIntent.setAction(ACTION_NEXT);
        PendingIntent nextPendingIntent = PendingIntent.getBroadcast(context, 1, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_next, nextPendingIntent);

        // Intent for prev natively
        Intent prevIntent = new Intent(context, VocabularyWidgetProvider.class);
        prevIntent.setAction(ACTION_PREV);
        PendingIntent prevPendingIntent = PendingIntent.getBroadcast(context, 4, prevIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_prev, prevPendingIntent);

        // Intent for revealing the definition
        Intent revealIntent = new Intent(context, VocabularyWidgetProvider.class);
        revealIntent.setAction(ACTION_REVEAL);
        PendingIntent revealPendingIntent = PendingIntent.getBroadcast(context, 3, revealIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_btn_reveal, revealPendingIntent);

        // Intent to launch the app when clicking the text container
        Intent containerIntent = new Intent(context, MainActivity.class);
        PendingIntent containerPendingIntent = PendingIntent.getActivity(context, 2, containerIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_container, containerPendingIntent);

        // Instruct the widget manager to update the widget
        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
