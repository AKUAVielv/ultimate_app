package app.ultimate.steps;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.health.connect.AggregateRecordsRequest;
import android.health.connect.AggregateRecordsResponse;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.LocalTimeRangeFilter;
import android.health.connect.datatypes.StepsRecord;
import android.os.OutcomeReceiver;
import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

/** Reads the daily totals of today and the two days before, and sends them to the person's private address. */
final class Steps {
  static final String READ = "android.permission.health.READ_STEPS", BACK = "android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND";
  static final int OK = 0, NET = 1, ADDRESS = 2, SERVER = 3, HEALTH = 4, NOT_READY = 5, BACKGROUND = 6;
  /** Only the app's own kind of address, so a wrong paste never sends anything anywhere else. */
  private static final Pattern ADDR = Pattern.compile("https://[a-z0-9]{20}\\.supabase\\.co/functions/v1/steps/[A-Za-z0-9_-]{43}");

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("steps", Context.MODE_PRIVATE); }
  static boolean valid(String a) { return a != null && ADDR.matcher(a).matches(); }
  static String address(Context c) { return prefs(c).getString("addr", ""); }
  static boolean has(Context c, String p) { return c.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  static boolean knows(Context c, String p) { try { c.getPackageManager().getPermissionInfo(p, 0); return true; } catch (PackageManager.NameNotFoundException e) { return false; } }

  /** The day's total, without counting twice what several apps recorded. -1: nothing recorded. Never call it on the main thread. */
  static long read(Context c, LocalDate day) throws Exception {
    HealthConnectManager m = c.getSystemService(HealthConnectManager.class);
    if (m == null) throw new IllegalStateException("none");
    AggregateRecordsRequest<Long> q = new AggregateRecordsRequest.Builder<Long>(
        new LocalTimeRangeFilter.Builder().setStartTime(day.atStartOfDay()).setEndTime(day.plusDays(1).atStartOfDay()).build())
        .addAggregationType(StepsRecord.STEPS_COUNT_TOTAL).build();
    final long[] v = {-1}; final Exception[] e = {null}; final CountDownLatch l = new CountDownLatch(1);
    m.aggregate(q, Runnable::run, new OutcomeReceiver<AggregateRecordsResponse<Long>, HealthConnectException>() {
      @Override public void onResult(AggregateRecordsResponse<Long> r) { Long n = r.get(StepsRecord.STEPS_COUNT_TOTAL); if (n != null) v[0] = n; l.countDown(); }
      @Override public void onError(HealthConnectException x) { e[0] = x; l.countDown(); }
    });
    if (!l.await(20, TimeUnit.SECONDS)) throw new IllegalStateException("time");
    if (e[0] != null) throw e[0];
    return v[0];
  }

  static synchronized int send(Context c, boolean background) {
    String a = address(c);
    if (!valid(a) || !has(c, READ)) return NOT_READY;
    SharedPreferences.Editor ed = prefs(c).edit();
    StringBuilder b = new StringBuilder(); LocalDate now = LocalDate.now();
    try {
      for (int i = 2; i >= 0; i--) { LocalDate d = now.minusDays(i); long n = read(c, d); if (i == 0) ed.putLong("n", n).putString("nd", d.toString()); if (n > 0) b.append(b.length() > 0 ? "," : "").append("{\"date\":\"").append(d).append("\",\"steps\":").append(n).append('}'); }
    } catch (Exception e) {
      boolean deny = e instanceof SecurityException || (e instanceof HealthConnectException && ((HealthConnectException) e).getErrorCode() == HealthConnectException.ERROR_SECURITY);
      int r = background && deny ? BACKGROUND : HEALTH; ed.putInt("r", r).putString("x", e instanceof HealthConnectException ? "" + ((HealthConnectException) e).getErrorCode() : e.getClass().getSimpleName()).apply(); return r;
    }
    int r = NET; String x = ""; HttpURLConnection h = null;
    try {
      h = (HttpURLConnection) new URL(a).openConnection();
      h.setConnectTimeout(15000); h.setReadTimeout(20000); h.setInstanceFollowRedirects(false); h.setRequestMethod("POST"); h.setDoOutput(true); h.setRequestProperty("Content-Type", "application/json");
      byte[] p = ("{\"source\":\"health_connect\",\"daily_totals\":[" + b + "]}").getBytes(StandardCharsets.UTF_8);
      h.setFixedLengthStreamingMode(p.length);
      try (OutputStream o = h.getOutputStream()) { o.write(p); }
      int s = h.getResponseCode(); r = s >= 200 && s < 300 ? OK : s == 401 ? ADDRESS : SERVER; x = "" + s;
    } catch (IOException e) { r = NET; } finally { if (h != null) h.disconnect(); }
    if (r == OK) ed.putLong("at", System.currentTimeMillis());
    ed.putInt("r", r).putString("x", x).apply();
    return r;
  }
}
