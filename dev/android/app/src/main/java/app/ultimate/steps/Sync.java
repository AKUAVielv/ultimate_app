package app.ultimate.steps;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/** The system runs this about every 15 minutes, the shortest it allows, also after a restart. */
public final class Sync extends JobService {
  static void plan(Context c) {
    JobScheduler s = c.getSystemService(JobScheduler.class);
    if (!Steps.valid(Steps.address(c))) { s.cancel(1); return; }
    if (s.getPendingJob(1) == null) s.schedule(new JobInfo.Builder(1, new ComponentName(c, Sync.class)).setPeriodic(15 * 60_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
  }
  @Override public boolean onStartJob(JobParameters p) { new Thread(() -> { int r = Steps.send(getApplicationContext(), true); jobFinished(p, r == Steps.NET || r == Steps.SERVER); }).start(); return true; }
  @Override public boolean onStopJob(JobParameters p) { return true; }
}
