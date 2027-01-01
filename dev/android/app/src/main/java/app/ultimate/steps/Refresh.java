package app.ultimate.steps;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.WindowManager;

/** Opened by the button in Ultimate App: invisible, sends the steps right away and closes. It takes nothing from who opens it. */
public final class Refresh extends Activity {
  @Override protected void onCreate(Bundle s) {
    super.onCreate(s);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE);
    if (!Steps.valid(Steps.address(this)) || !Steps.has(this, Steps.READ)) { startActivity(new Intent(this, Main.class)); finish(); return; }
    Sync.plan(this); new Handler(Looper.getMainLooper()).postDelayed(this::finish, 12_000);
  }
  // Health Connect lets it read once it is on screen
  @Override protected void onResume() { super.onResume(); if (!isFinishing()) new Thread(() -> { Steps.send(getApplicationContext(), false); runOnUiThread(this::finish); }).start(); }
}
