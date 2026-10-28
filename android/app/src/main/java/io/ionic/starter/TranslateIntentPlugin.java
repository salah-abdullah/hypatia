package io.ionic.starter;

import android.content.Intent;
import android.os.Build;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Capacitor plugin that opens Android's system translate popup for a given word.
 *
 * Fires ACTION_PROCESS_TEXT, which any installed translation app (e.g. Google
 * Translate) can handle as a floating bottom sheet. Called from Flashcard.vue via:
 *
 *   TranslateIntent.processText({ text: selectedWord })
 *
 * Requires Android M (API 23) — ACTION_PROCESS_TEXT was introduced then.
 */
@CapacitorPlugin(name = "TranslateIntent")
public class TranslateIntentPlugin extends Plugin {

    /**
     * Fires ACTION_PROCESS_TEXT for the given text string.
     *
     * Uses Capacitor's startActivityForResult (not plain startActivity) because Android
     * requires the intent to be launched from the current task stack to render as a
     * floating popup rather than a full-screen activity.
     *
     * @param call expects a "text" string; resolves on success, rejects on error.
     */
    @PluginMethod
    public void processText(PluginCall call) {
        String text = call.getString("text");

        if (text == null || text.isEmpty()) {
            call.reject("Must provide text");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                Intent intent = new Intent(Intent.ACTION_PROCESS_TEXT);
                intent.setType("text/plain");
                intent.putExtra(Intent.EXTRA_PROCESS_TEXT, text);
                // READONLY = true: we don't want translation apps to replace the text
                intent.putExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, true);

                startActivityForResult(call, intent, "onProcessTextResult");
            } catch (Exception e) {
                call.reject("Failed to open translate intent: " + e.getMessage());
            }
        } else {
            call.reject("PROCESS_TEXT intent requires Android M or higher");
        }
    }

    /**
     * Called when the translate activity returns. The result is ignored — we only
     * needed the activity to open. Resolves the call so the Vue promise settles.
     */
    @ActivityCallback
    private void onProcessTextResult(PluginCall call, ActivityResult result) {
        call.resolve();
    }
}
