package com.wavelord.cappylord;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    private static final int REQ_OVERLAY = 1001;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // DO NOT start service here before permission check - see onResume
        // Bridge: JS calls window.AndroidBridge.minimizeToBubble() / returnToApp()
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(android.webkit.WebView webView) {
                webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        // Check overlay permission, do NOT re-ask in loop
        // Service is started only from minimizeToBubble() after user taps collapse
    }

    @Override
    public void onPause() {
        super.onPause();
    }

    @Override
    public void onStart() {
        super.onStart();
    }

    @Override
    public void onStop() {
        super.onStop();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_OVERLAY) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && Settings.canDrawOverlays(this)) {
                startBuddyService();
                moveTaskToBack(true);
            } else {
                Toast.makeText(this, "Bubble needs Draw over other apps permission", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void startBuddyService() {
        Intent i = new Intent(this, FloatingBuddyService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(i);
        } else {
            startService(i);
        }
    }

    // NEVER DELETE THIS BRIDGE - game.js calls it for BUBBLE_RULE
    public class AndroidBridge {
        @JavascriptInterface
        public void minimizeToBubble() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(MainActivity.this)) {
                    Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()));
                    startActivityForResult(intent, REQ_OVERLAY);
                    Toast.makeText(MainActivity.this, "Allow Draw over other apps for bubble", Toast.LENGTH_LONG).show();
                    return;
                }
                startBuddyService();
                moveTaskToBack(true);
            });
        }

        @JavascriptInterface
        public void returnToApp() {
            runOnUiThread(() -> {
                Intent i = new Intent(MainActivity.this, MainActivity.class);
                i.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(i);
                // Stop bubble when back in app - web bubble takes over
                stopService(new Intent(MainActivity.this, FloatingBuddyService.class));
            });
        }
    }
}
