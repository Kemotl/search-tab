package com.kemo.app

import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.os.Build
import android.os.IBinder
import android.os.PowerManager

/** Keeps the process alive while music plays in the background and shows lock-screen / notification controls. */
class MediaService : Service() {
    companion object {
        const val CH = "kemo_media"; const val ID = 7
        const val ACTION = "com.kemo.app.MEDIA"
        @Volatile var inst: MediaService? = null
    }
    private var title = ""; private var artist = ""; private var playing = false
    private var wl: PowerManager.WakeLock? = null

    override fun onBind(i: Intent?): IBinder? = null
    override fun onCreate() {
        super.onCreate(); inst = this
        if (Build.VERSION.SDK_INT >= 26) (getSystemService(NOTIFICATION_SERVICE) as NotificationManager)
            .createNotificationChannel(NotificationChannel(CH, "Music playback", NotificationManager.IMPORTANCE_LOW))
    }
    override fun onStartCommand(i: Intent?, f: Int, id: Int): Int {
        title = i?.getStringExtra("t") ?: title; artist = i?.getStringExtra("a") ?: artist; playing = i?.getBooleanExtra("p", playing) ?: playing
        show(true); return START_NOT_STICKY
    }
    fun update(t: String, a: String, p: Boolean) { title = t; artist = a; playing = p; show(false) }

    private fun pi(cmd: String, code: Int) = PendingIntent.getBroadcast(this, code,
        Intent(ACTION).setPackage(packageName).putExtra("cmd", cmd), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    private fun act(icon: Int, label: String, cmd: String, code: Int) =
        Notification.Action.Builder(Icon.createWithResource(this, icon), label, pi(cmd, code)).build()

    private fun show(first: Boolean) {
        val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CH) else Notification.Builder(this)
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle(title.ifEmpty { "Vibe Arena" }).setContentText(artist)
            .setContentIntent(open).setOngoing(playing).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(act(android.R.drawable.ic_media_previous, "Previous", "prev", 1))
            .addAction(if (playing) act(android.R.drawable.ic_media_pause, "Pause", "pause", 2) else act(android.R.drawable.ic_media_play, "Play", "play", 3))
            .addAction(act(android.R.drawable.ic_media_next, "Next", "next", 4))
            .setStyle(Notification.MediaStyle().setShowActionsInCompactView(0, 1, 2)).build()
        if (first) { if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK) else startForeground(ID, n) }
        else (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).notify(ID, n)
        lock(playing)
    }
    private fun lock(on: Boolean) {
        try {
            if (on && wl?.isHeld != true) { wl = (getSystemService(Context.POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kemo:audio"); wl?.acquire(6 * 60 * 60 * 1000L) }
            else if (!on && wl?.isHeld == true) wl?.release()
        } catch (_: Exception) {}
    }
    override fun onDestroy() { lock(false); inst = null; super.onDestroy() }
}
