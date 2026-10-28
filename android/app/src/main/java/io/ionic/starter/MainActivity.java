package io.ionic.starter;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

/**
 * App entry point.
 *
 * Extends Capacitor's BridgeActivity, which embeds the WebView and wires the
 * JavaScript ↔ Java bridge. The only customization here is registering
 * TranslateIntentPlugin so the Vue layer can fire Android's system translate
 * popup via Capacitor.Plugins.TranslateIntent.processText().
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        registerPlugin(TranslateIntentPlugin.class);
    }
}

