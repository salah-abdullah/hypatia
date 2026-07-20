package io.ionic.starter;

import android.content.Intent;
import android.os.Build;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "TranslateIntent")
public class TranslateIntentPlugin extends Plugin {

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
                intent.putExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, true);
                
                // Use Capacitor's built-in Activity Result API.
                // This correctly binds the intent to the current task stack,
                // which is required by Android to render it as a floating popup/bottom sheet!
                startActivityForResult(call, intent, "onProcessTextResult");
            } catch (Exception e) {
                call.reject("Failed to open translate intent: " + e.getMessage());
            }
        } else {
            call.reject("PROCESS_TEXT intent requires Android M or higher");
        }
    }

    @ActivityCallback
    private void onProcessTextResult(PluginCall call, ActivityResult result) {
        // We don't care about the result, we just needed it to run as a dialog.
        call.resolve();
    }
}
