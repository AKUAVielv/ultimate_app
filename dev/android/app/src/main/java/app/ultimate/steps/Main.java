package app.ultimate.steps;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.ext.SdkExtensions;
import android.provider.Settings;
import android.text.format.DateUtils;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.text.NumberFormat;
import java.time.LocalDate;

public final class Main extends Activity {
  private TextView num, state, t1, t2, t3; private Button b1, b2, b3, go; private boolean busy; private final java.util.Set<String> asked = new java.util.HashSet<>();
  private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }

  private TextView text(LinearLayout p, String s, float size, int color, boolean bold) { TextView t = new TextView(this); t.setText(s); t.setTextSize(size); t.setTextColor(getColor(color)); if (bold) t.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL)); p.addView(t); return t; }
  private Button button(LinearLayout p, int s, boolean main, View.OnClickListener f) {
    Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextSize(15); b.setStateListAnimator(null); b.setMinHeight(dp(48)); b.setMinimumHeight(dp(48)); b.setPadding(dp(20), 0, dp(20), 0);
    GradientDrawable g = new GradientDrawable(); g.setCornerRadius(dp(14)); g.setColor(getColor(main ? R.color.ink : R.color.bg)); b.setBackground(g); b.setTextColor(getColor(main ? R.color.bg : R.color.ink)); b.setOnClickListener(f);
    LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(main ? -1 : -2, -2); l.topMargin = dp(12); p.addView(b, l); return b;
  }
  private LinearLayout card(LinearLayout p) { LinearLayout c = new LinearLayout(this); c.setOrientation(LinearLayout.VERTICAL); c.setPadding(dp(20), dp(20), dp(20), dp(20)); GradientDrawable g = new GradientDrawable(); g.setCornerRadius(dp(20)); g.setColor(getColor(R.color.card)); c.setBackground(g); LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(-1, -2); l.topMargin = dp(16); p.addView(c, l); return c; }

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s);
    LinearLayout r = new LinearLayout(this); r.setOrientation(LinearLayout.VERTICAL); r.setPadding(dp(20), dp(12), dp(20), dp(32));
    text(r, getString(R.string.app), 28, R.color.ink, true); text(r, getString(R.string.why), 15, R.color.mut, false).setPadding(0, dp(4), 0, 0);
    LinearLayout c = card(r); num = text(c, "–", 48, R.color.ink, true); text(c, getString(R.string.today), 15, R.color.mut, false); state = text(c, "", 15, R.color.mut, false); state.setPadding(0, dp(12), 0, 0); go = button(c, R.string.send, true, v -> send());
    c = card(r); text(c, getString(R.string.s1), 17, R.color.ink, true); t1 = text(c, "", 15, R.color.mut, false); b1 = button(c, R.string.paste, false, v -> paste());
    c = card(r); text(c, getString(R.string.s2), 17, R.color.ink, true); t2 = text(c, "", 15, R.color.mut, false); b2 = button(c, R.string.allow, false, v -> allow());
    c = card(r); text(c, getString(R.string.s3), 17, R.color.ink, true); t3 = text(c, "", 15, R.color.mut, false); b3 = button(c, R.string.allow, false, v -> battery());
    TextView f = text(r, getString(R.string.next) + "\nAndroid " + Build.VERSION.RELEASE + " · Health Connect " + SdkExtensions.getExtensionVersion(Build.VERSION_CODES.UPSIDE_DOWN_CAKE), 13, R.color.mut, false); f.setPadding(0, dp(20), 0, 0); f.setGravity(Gravity.CENTER); f.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
    ScrollView w = new ScrollView(this); w.setVerticalScrollBarEnabled(false); w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.addView(r);
    w.setOnApplyWindowInsetsListener((v, i) -> { android.graphics.Insets b = i.getInsets(WindowInsets.Type.systemBars()); v.setPadding(0, b.top, 0, b.bottom); return WindowInsets.CONSUMED; });
    getWindow().setDecorFitsSystemWindows(false); setContentView(w);
  }
  @Override protected void onResume() { super.onResume(); Sync.plan(this); draw(); if (ready()) send(); }
  private boolean ready() { return Steps.valid(Steps.address(this)) && Steps.has(this, Steps.READ); }
  private boolean free() { return getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()); }

  private void draw() {
    SharedPreferences p = Steps.prefs(this); boolean a = Steps.valid(Steps.address(this)), rd = Steps.has(this, Steps.READ), bk = Steps.has(this, Steps.BACK), kn = Steps.knows(this, Steps.BACK);
    long n = LocalDate.now().toString().equals(p.getString("nd", "")) ? p.getLong("n", -1) : -1; num.setText(n < 0 ? "–" : NumberFormat.getIntegerInstance().format(n));
    long at = p.getLong("at", 0); int r = p.getInt("r", 0); String x = p.getString("x", "");
    String s = at == 0 ? getString(R.string.never) : getString(R.string.sent, DateUtils.isToday(at) ? DateUtils.formatDateTime(this, at, DateUtils.FORMAT_SHOW_TIME) : DateUtils.formatDateTime(this, at, DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_SHOW_TIME | DateUtils.FORMAT_NO_YEAR));
    String e = r == Steps.NET ? getString(R.string.e_net) : r == Steps.ADDRESS ? getString(R.string.e_addr) : r == Steps.SERVER ? getString(R.string.e_srv, x) : r == Steps.HEALTH ? getString(R.string.e_read, x) : r == Steps.BACKGROUND ? getString(R.string.e_bg) : ready() && at > 0 && n <= 0 ? getString(R.string.nosteps) : "";
    state.setText(busy ? getString(R.string.sending) : e.isEmpty() ? s : s + "\n" + e); go.setEnabled(ready() && !busy); go.setAlpha(ready() ? 1f : .35f);
    t1.setText(a ? R.string.saved : R.string.s1h); b1.setText(a ? R.string.change : R.string.paste);
    t2.setText(!rd ? R.string.s2h : bk ? R.string.allowed : kn ? R.string.nobg : R.string.nobgsup); b2.setVisibility(rd && (bk || !kn) ? View.GONE : View.VISIBLE);
    t3.setText(free() ? R.string.batok : R.string.s3h); b3.setText(free() ? R.string.open : R.string.allow);
  }
  private void send() { if (busy || !ready()) return; busy = true; draw(); new Thread(() -> { Steps.send(getApplicationContext(), false); runOnUiThread(() -> { busy = false; if (!isDestroyed()) draw(); }); }).start(); }
  private void paste() {
    ClipData d = getSystemService(ClipboardManager.class).getPrimaryClip(); CharSequence t = d == null || d.getItemCount() == 0 ? null : d.getItemAt(0).coerceToText(this); String a = t == null ? "" : t.toString().trim();
    if (!Steps.valid(a)) { Toast.makeText(this, R.string.badaddr, Toast.LENGTH_LONG).show(); return; }
    Steps.prefs(this).edit().putString("addr", a).remove("at").remove("r").remove("x").apply(); Sync.plan(this); draw(); send();
  }
  private void allow() {
    boolean rd = Steps.has(this, Steps.READ); String want = rd ? Steps.BACK : Steps.READ;
    // once it was refused Android may no longer ask: open Health Connect's own page instead
    if (asked.contains(want) && !shouldShowRequestPermissionRationale(want)) { try { startActivity(new Intent("android.health.connect.action.MANAGE_HEALTH_PERMISSIONS").putExtra(Intent.EXTRA_PACKAGE_NAME, getPackageName())); return; } catch (RuntimeException e) { /* ask again below */ } }
    asked.add(want); requestPermissions(rd || !Steps.knows(this, Steps.BACK) ? new String[]{want} : new String[]{Steps.READ, Steps.BACK}, 1);
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { super.onRequestPermissionsResult(q, p, g); draw(); send(); }
  @android.annotation.SuppressLint("BatteryLife")
  private void battery() { Uri u = Uri.parse("package:" + getPackageName()); try { startActivity(new Intent(free() ? Settings.ACTION_APPLICATION_DETAILS_SETTINGS : Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, u)); } catch (RuntimeException e) { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, u)); } }
}
