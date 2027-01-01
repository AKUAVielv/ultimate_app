#!/bin/bash
# Runs the app on a virtual phone: permission screen, a wrong address, the job in the background. Results go to out/.
set -x; P=app.ultimate.steps; O=out; shot() { sleep 3; adb exec-out screencap -p > $O/$1.png; }
tap() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb shell cat /sdcard/u.xml | python3 -c "
import re,sys
L=re.findall(r'text=\"([^\"]*)\".*?bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"',sys.stdin.read());m=[x for x in L if x[0]==sys.argv[1]]
print(*( [(int(m[0][1])+int(m[0][3]))//2,(int(m[0][2])+int(m[0][4]))//2] if m else []))" "$1" | xargs -r adb shell input tap; }
adb install -r dev/android/app/build/outputs/apk/debug/app-debug.apk; sleep 45; adb logcat -c
adb shell am start -W -n $P/.Main; shot 1_start; tap Allow; sleep 8; shot 2_permission
U() { adb shell uiautomator dump /sdcard/v.xml >/dev/null; echo "--- $1"; adb shell cat /sdcard/v.xml | grep -oE 'text="[^"]+"' ; adb shell dumpsys activity activities | grep "topResumedActivity"; }
U first > $O/ask.txt; tap "Get started"; sleep 10; shot 2b_permission; U second >> $O/ask.txt; tap Steps; sleep 2; tap Allow; sleep 6; shot 2c; U third >> $O/ask.txt; tap Allow; sleep 6; shot 2d; U fourth >> $O/ask.txt; adb shell dumpsys package $P | grep "health.*granted" >> $O/ask.txt; adb logcat -d | grep -iE "PermissionsActivity|healthconnect|HealthConnect|GrantPerm|$P" | grep -viE "ApkAssets|PackageWatchdog|ziparchive" | tail -50 > $O/hc.txt; adb shell input keyevent BACK; sleep 1; adb shell input keyevent BACK
adb shell dumpsys package $P | grep -i "health" > $O/perms.txt; adb shell pm grant $P android.permission.health.READ_STEPS; adb shell pm grant $P android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND
adb shell am force-stop $P
K=$(printf 'z%.0s' $(seq 43)); echo "<?xml version='1.0' encoding='utf-8' standalone='yes' ?><map><string name=\"addr\">https://fnobwuukuuhsbvgguvdg.supabase.co/functions/v1/steps/$K</string></map>" > /tmp/steps.xml
adb push /tmp/steps.xml /data/local/tmp/; adb shell "run-as $P mkdir -p shared_prefs; run-as $P cp /data/local/tmp/steps.xml shared_prefs/steps.xml"
adb shell am start -W -n $P/.Main; sleep 8; shot 3_wrong_address; adb shell run-as $P cat shared_prefs/steps.xml > $O/open.xml
adb shell dumpsys jobscheduler $P | grep -iE "PERIODIC|PERSISTED|JOB #" | head > $O/job.txt
adb shell input keyevent HOME; sleep 2; adb shell "run-as $P cp /data/local/tmp/steps.xml shared_prefs/steps.xml"; adb shell am kill $P; sleep 2; adb shell cmd jobscheduler run -f --user 0 $P 1 > $O/run.txt 2>&1; sleep 15; adb shell dumpsys jobscheduler $P | sed -n "1,400p" | grep -A45 "JOB #" > $O/jobs.txt; adb logcat -d | grep -iE "JobSched|steps|healthconnect" | tail -60 > $O/bg.txt; adb shell run-as $P cat shared_prefs/steps.xml > $O/background.xml
adb shell cmd uimode night yes; adb shell cmd locale set-app-locales $P --user 0 --locales es-ES > $O/loc.txt 2>&1; adb shell cmd locale get-app-locales $P --user 0 >> $O/loc.txt 2>&1; adb shell am force-stop $P; adb shell am start -W -n $P/.Main; sleep 5; shot 4_dark_spanish
adb shell wm density 560; adb shell am start -W -n $P/.Main; shot 5_large
adb logcat -d | grep -E "AndroidRuntime|$P" | tail -60 > $O/logcat.txt; true

# the signed file people install
if [ -f steps.apk ]; then
adb uninstall $P; adb install steps.apk > $O/signed.txt 2>&1; adb logcat -c; adb root; sleep 4; adb shell pm grant $P android.permission.health.READ_STEPS; adb shell pm grant $P android.permission.health.READ_HEALTH_DATA_IN_BACKGROUND
adb shell am start -W -n $P/.Main; sleep 4; adb shell am force-stop $P; D=/data/data/$P; adb shell "mkdir -p $D/shared_prefs; cp /data/local/tmp/steps.xml $D/shared_prefs/steps.xml; chown -R \$(stat -c %u:%g $D) $D/shared_prefs; restorecon -R $D"
adb shell am start -W -n $P/.Main; sleep 8; shot 6_signed; adb shell cat $D/shared_prefs/steps.xml >> $O/signed.txt; echo "== refresh from the browser" >> $O/signed.txt; adb shell am force-stop $P; adb shell cp /data/local/tmp/steps.xml $D/shared_prefs/steps.xml; adb shell "chown \$(stat -c %u:%g $D) $D/shared_prefs/steps.xml; restorecon $D/shared_prefs/steps.xml"; adb shell am start -a android.settings.SETTINGS; sleep 3
adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d ultimatesteps://refresh >> $O/signed.txt; adb exec-out screencap -p > $O/7_during.png; sleep 7; adb shell cat $D/shared_prefs/steps.xml >> $O/signed.txt; adb shell dumpsys activity activities | grep topResumedActivity >> $O/signed.txt; shot 8_after; adb shell am start -a android.settings.APPLICATION_DETAILS_SETTINGS -d package:$P; shot 9_icon; adb logcat -d | grep -E "FATAL|AndroidRuntime.*(Exception|$P)" >> $O/signed.txt; fi; true
