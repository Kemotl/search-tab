package com.kemo.app

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.webkit.*
import android.widget.*

const val HOME = "https://kemo-search.vercel.app/"
const val SEARCH = "https://search.brave.com/search?q="

class MainActivity : android.app.Activity() {
    private fun myCode(): Int = @Suppress("DEPRECATION") packageManager.getPackageInfo(packageName, 0).versionCode

    inner class Bridge {
        private fun official() = mainOfficial
        @JavascriptInterface fun version(): String = @Suppress("DEPRECATION") packageManager.getPackageInfo(packageName, 0).versionName ?: ""
        @JavascriptInterface fun isOnline(): Boolean = try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager
            val c = cm.getNetworkCapabilities(cm.activeNetwork)
            c != null && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        } catch (_: Exception) { true }
        @JavascriptInterface fun media(t: String, a: String, p: Boolean, pos: Double, dur: Double, cv: String) {
            if (!official()) return
            MediaService.pos = pos.toLong(); MediaService.dur = dur.toLong()
            if (cv != "=") MediaService.art = if (cv.isEmpty()) null else try { val b = android.util.Base64.decode(cv, android.util.Base64.DEFAULT); android.graphics.BitmapFactory.decodeByteArray(b, 0, b.size) } catch (_: Exception) { null }
            nowPlaying(t, a, p)
        }
        @JavascriptInterface fun nowPlaying(t: String, a: String, p: Boolean) {
            if (!official()) return
            runOnUiThread {
                if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED)
                    requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 1)
                val s = MediaService.inst
                if (s != null) s.update(t, a, p) else if (p) try {
                    val i = Intent(this@MainActivity, MediaService::class.java).putExtra("t", t).putExtra("a", a).putExtra("p", p)
                    if (android.os.Build.VERSION.SDK_INT >= 26) startForegroundService(i) else startService(i)
                } catch (_: Exception) {}
            }
        }
        @JavascriptInterface fun checkUpdate() { if (official()) checkForUpdate(true) }
    }

    private fun checkForUpdate(manual: Boolean) {
        Thread {
            try {
                val c = java.net.URL(HOME + "app-version.json?t=" + System.currentTimeMillis()).openConnection() as java.net.HttpURLConnection
                c.connectTimeout = 8000; c.readTimeout = 8000
                val j = org.json.JSONObject(c.inputStream.bufferedReader().readText())
                val code = j.getInt("code"); val name = j.optString("name", "")
                runOnUiThread {
                    if (code > myCode()) {
                        android.app.AlertDialog.Builder(this).setTitle("Update available").setMessage("New version $name is ready. Install now?")
                            .setPositiveButton("Update") { _, _ -> downloadApk(HOME + j.optString("url", "kemo.apk") + "?v=" + code) }
                            .setNegativeButton("Later", null).show()
                    } else if (manual) Toast.makeText(this, "You're up to date ✓", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) { if (manual) runOnUiThread { Toast.makeText(this, "Couldn't check (no internet?)", Toast.LENGTH_SHORT).show() } }
        }.start()
    }

    private fun downloadApk(u: String) {
        if (android.os.Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
            Toast.makeText(this, "Allow installing from this app, then tap Update again", Toast.LENGTH_LONG).show()
            startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName"))); return
        }
        val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val id = dm.enqueue(DownloadManager.Request(Uri.parse(u)).setTitle("Vibe Arena update").setMimeType("application/vnd.android.package-archive")
            .setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, "kemo-update.apk")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED))
        Toast.makeText(this, "Downloading update…", Toast.LENGTH_SHORT).show()
        registerReceiver(object : android.content.BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) {
                if (i.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1) != id) return
                unregisterReceiver(this)
                val uri = dm.getUriForDownloadedFile(id) ?: return
                startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
            }
        }, android.content.IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE), if (android.os.Build.VERSION.SDK_INT >= 33) Context.RECEIVER_EXPORTED else 0)
    }

    private lateinit var topBar: View
    private lateinit var navBar: View
    private lateinit var web: WebView
    private lateinit var url: EditText
    private lateinit var bar: ProgressBar
    private lateinit var shield: TextView
    private lateinit var root: FrameLayout
    private var customView: View? = null
    private var customCb: WebChromeClient.CustomViewCallback? = null

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun btn(t: String, f: () -> Unit) = TextView(this).apply {
        text = t; textSize = 18f; setTextColor(Color.WHITE); gravity = Gravity.CENTER
        setPadding(dp(10), dp(6), dp(10), dp(6)); setOnClickListener { f() }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        AdBlock.load(this)
        root = FrameLayout(this)
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.parseColor("#0b0818")) }
        val top = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(4), dp(4), dp(4), dp(4)) }
        url = EditText(this).apply {
            setSingleLine(); setTextColor(Color.WHITE); setHintTextColor(Color.GRAY); hint = "Search or type URL"
            textSize = 14f; imeOptions = EditorInfo.IME_ACTION_GO; setBackgroundColor(Color.parseColor("#1b1533")); setPadding(dp(12), dp(8), dp(12), dp(8))
            inputType = android.text.InputType.TYPE_TEXT_VARIATION_URI
            setOnEditorActionListener { _, _, _ -> go(text.toString()); hideKb(); true }
            setOnFocusChangeListener { _, f -> if (f) post { selectAll() } }
        }
        shield = TextView(this).apply {
            setTextColor(Color.parseColor("#7CFFB2")); textSize = 13f; setPadding(dp(8), dp(6), dp(8), dp(6)); text = "🛡0"
            setOnClickListener {
                AdBlock.enabled = !AdBlock.enabled
                Toast.makeText(this@MainActivity, if (AdBlock.enabled) "Ad blocker ON" else "Ad blocker OFF (reloading)", Toast.LENGTH_SHORT).show()
                refreshShield(); web.reload()
            }
        }
        top.addView(btn("🏠") { if (tabs.size > 0 && web !== tabs[0]) showTab(0) else web.loadUrl(HOME) })
        top.addView(url, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        top.addView(shield)
        top.addView(btn("⟳") { web.reload() })
        bar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100; visibility = View.GONE }
        holder = FrameLayout(this)
        val nav = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER; setPadding(dp(4), dp(2), dp(4), dp(2)) }
        nav.addView(btn("‹") { if (web.canGoBack()) web.goBack() }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        nav.addView(btn("›") { if (web.canGoForward()) web.goForward() }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        tabBtn = btn("🗂1") { tabsDialog() }; nav.addView(tabBtn, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        nav.addView(btn("⤴") { startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, web.url), null)) }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        nav.addView(btn("🧹") { clearData() }, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        col.addView(top); col.addView(bar, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3)))
        col.addView(holder, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)); col.addView(nav)
        topBar = top; navBar = nav
        root.addView(col, FrameLayout.LayoutParams(-1, -1)); setContentView(root)

        setChrome(false)
        refreshShield()
        checkForUpdate(false)
        val first = makeWeb(); tabs.add(first); showTab(0); first.loadUrl(HOME)
        intent?.data?.toString()?.let { if (Uri.parse(it).host != OFFICIAL) newTab(it) }
        val f = android.content.IntentFilter(MediaService.ACTION)
        if (android.os.Build.VERSION.SDK_INT >= 33) registerReceiver(mediaRx, f, Context.RECEIVER_NOT_EXPORTED) else registerReceiver(mediaRx, f)
    }

    @Volatile private var mainOfficial = true
    private val tabs = mutableListOf<WebView>()
    private lateinit var holder: FrameLayout
    private lateinit var tabBtn: TextView
    private val OFFICIAL = "kemo-search.vercel.app"

    @SuppressLint("SetJavaScriptEnabled")
    private fun makeWeb(main: Boolean = tabs.isEmpty()): WebView {
        val w = WebView(this)
        w.settings.apply {
            javaScriptEnabled = true; domStorageEnabled = true; mediaPlaybackRequiresUserGesture = false
            javaScriptCanOpenWindowsAutomatically = false; setSupportMultipleWindows(false)   // popup block
            setGeolocationEnabled(false); allowFileAccess = false; allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            userAgentString = userAgentString.replace("; wv", "")
            if (main) { setSupportZoom(false); builtInZoomControls = false } else { builtInZoomControls = true }; displayZoomControls = false   // app tab: no pinch-zoom (it shifted the layout)
        }
        CookieManager.getInstance().apply { setAcceptCookie(true); setAcceptThirdPartyCookies(w, false) }
        w.setDownloadListener { u, ua, cd, mime, _ ->
            val r = DownloadManager.Request(Uri.parse(u)).setMimeType(mime).addRequestHeader("User-Agent", ua)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, URLUtil.guessFileName(u, cd, mime))
            (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(r)
            Toast.makeText(this, "Downloading…", Toast.LENGTH_SHORT).show()
        }
        w.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                if (!r.isForMainFrame && AdBlock.isBlocked(r.url.host)) {
                    AdBlock.blocked.incrementAndGet(); runOnUiThread { refreshShield() }
                    return WebResourceResponse("text/plain", "utf-8", java.io.ByteArrayInputStream(ByteArray(0)))
                }
                return null
            }
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                val u = r.url
                return when (u.scheme) {
                    "http" -> { v.loadUrl(u.buildUpon().scheme("https").build().toString()); true } // HTTPS upgrade
                    "https" -> if (r.isForMainFrame && v === tabs.firstOrNull() && u.host != OFFICIAL && !AdBlock.isBlocked(u.host)) { newTab(u.toString()); true } else if (r.isForMainFrame && AdBlock.isBlocked(u.host)) { Toast.makeText(this@MainActivity, "Blocked tracker site", Toast.LENGTH_SHORT).show(); true } else false
                    else -> { try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (_: Exception) {}; true }
                }
            }
            override fun onPageStarted(v: WebView, u: String, f: Bitmap?) { if (v === tabs.firstOrNull()) mainOfficial = Uri.parse(u).host == OFFICIAL; if (v === web) { setChrome(Uri.parse(u).host != OFFICIAL); url.setText(u); AdBlock.blocked.set(0); refreshShield() } }
            override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean {
                runOnUiThread {
                    val i = tabs.indexOf(v); if (i < 0) return@runOnUiThread
                    val shown = v === web
                    val n = makeWeb(i == 0); tabs[i] = n
                    if (shown) showTab(i)
                    try { v.destroy() } catch (_: Exception) {}
                    n.loadUrl(if (i == 0) HOME else "https://search.brave.com")
                }
                return true
            }
            override fun onPageFinished(v: WebView, u: String) { if (AdBlock.enabled) v.evaluateJavascript(AdBlock.CSS_JS, null) }
        }
        w.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(v: WebView, p: Int) { if (v === web) { bar.progress = p; bar.visibility = if (p in 1..99) View.VISIBLE else View.GONE } }
            override fun onShowCustomView(v: View, cb: CustomViewCallback) {
                customView = v; customCb = cb; root.addView(v, FrameLayout.LayoutParams(-1, -1))
                window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            }
            override fun onHideCustomView() {
                customView?.let { root.removeView(it) }; customView = null; customCb?.onCustomViewHidden()
                window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_VISIBLE
            }
            override fun onPermissionRequest(r: PermissionRequest) { r.deny() }   // no camera/mic for sites
        }
        if (main) w.addJavascriptInterface(Bridge(), "KemoApp")   // only the app tab gets the bridge
        return w
    }

    private fun showTab(i: Int) {
        holder.removeAllViews(); web = tabs[i]; holder.addView(web, FrameLayout.LayoutParams(-1, -1))
        url.setText(web.url ?: ""); setChrome(Uri.parse(web.url ?: HOME).host != OFFICIAL); tabBtn.text = "🗂${tabs.size}"
    }
    private fun newTab(u: String) { val w = makeWeb(); tabs.add(w); showTab(tabs.size - 1); w.loadUrl(u) }
    private fun closeTab(i: Int) {
        if (i == 0) { web.loadUrl(HOME); return }
        val w = tabs.removeAt(i); w.destroy(); showTab(minOf(i, tabs.size - 1).coerceAtLeast(0))
    }
    private fun tabsDialog() {
        val names = tabs.mapIndexed { i, w -> (if (i == 0) "🏠 Vibe Arena" else (w.title?.takeIf { it.isNotBlank() } ?: w.url ?: "New tab")) + (if (w === web) "  •" else "") }.toTypedArray()
        android.app.AlertDialog.Builder(this).setTitle("Tabs").setItems(names) { _, i -> showTab(i) }
            .setPositiveButton("＋ New tab") { _, _ -> newTab("https://search.brave.com") }
            .setNegativeButton("Close this tab") { _, _ -> closeTab(tabs.indexOf(web)) }.setNeutralButton("Cancel", null).show()
    }

    private val mediaRx = object : android.content.BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) { tabs.firstOrNull()?.evaluateJavascript("window.KemoMedia&&KemoMedia('${i.getStringExtra("cmd")}')", null) }
    }

    /** App mode: on our own site no browser bars at all. Bars appear only on outside websites. */
    private fun setChrome(show: Boolean) { val v = if (show) View.VISIBLE else View.GONE; topBar.visibility = v; navBar.visibility = v }
    private fun refreshShield() { shield.text = if (AdBlock.enabled) "🛡${AdBlock.blocked.get()}" else "🛡off"; shield.setTextColor(Color.parseColor(if (AdBlock.enabled) "#7CFFB2" else "#888888")) }
    private fun hideKb() { (getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(url.windowToken, 0); url.clearFocus() }

    private fun go(q: String) {
        val t = q.trim(); if (t.isEmpty()) return
        val isUrl = !t.contains(' ') && (t.startsWith("http") || t.contains('.'))
        web.loadUrl(if (isUrl) (if (t.startsWith("http")) t.replaceFirst("http://", "https://") else "https://$t") else SEARCH + Uri.encode(t))
    }

    private fun clearData() {
        web.clearCache(true); web.clearHistory()
        CookieManager.getInstance().removeAllCookies(null); CookieManager.getInstance().flush()
        Toast.makeText(this, "Cleared cookies, cache & history", Toast.LENGTH_SHORT).show(); web.loadUrl(HOME)
    }

    @Deprecated("") override fun onBackPressed() {
        when { customView != null -> web.webChromeClient?.onHideCustomView(); web.canGoBack() -> web.goBack(); web !== tabs[0] -> closeTab(tabs.indexOf(web)); else -> super.onBackPressed() }
    }
    override fun onDestroy() { try { unregisterReceiver(mediaRx) } catch (_: Exception) {}; stopService(Intent(this, MediaService::class.java)); super.onDestroy() }
    override fun onResume() { super.onResume(); if (::web.isInitialized && web.url.isNullOrEmpty()) web.loadUrl(HOME) }
    override fun onPause() { super.onPause(); CookieManager.getInstance().flush() }
}
