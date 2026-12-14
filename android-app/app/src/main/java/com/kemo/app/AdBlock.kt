package com.kemo.app

import android.content.Context
import java.util.concurrent.atomic.AtomicInteger

/** Domain-level blocker (StevenBlack hosts list bundled in assets/hosts.txt). */
object AdBlock {
    @Volatile private var set: HashSet<String> = HashSet()
    @Volatile var ready = false
    val blocked = AtomicInteger(0)
    @Volatile var enabled = true
    private val allow = listOf("kemo-search.vercel.app")

    fun load(ctx: Context) {
        Thread {
            val s = HashSet<String>(100_000)
            ctx.assets.open("hosts.txt").bufferedReader().useLines { l -> l.forEach { if (it.isNotBlank()) s.add(it.trim()) } }
            set = s; ready = true
        }.start()
    }

    fun isBlocked(host: String?): Boolean {
        if (!enabled || !ready || host == null) return false
        var h = host.lowercase()
        if (allow.any { h == it || h.endsWith(".$it") }) return false
        while (true) {
            if (set.contains(h)) return true
            val i = h.indexOf('.')
            if (i < 0 || h.indexOf('.', i + 1) < 0) return false  // never test bare TLD
            h = h.substring(i + 1)
        }
    }

    /** Hides leftover ad containers on pages (cosmetic filtering). */
    const val CSS_JS = """(function(){var s=document.getElementById('__kemo_ab');if(s)return;s=document.createElement('style');s.id='__kemo_ab';
s.textContent='ins.adsbygoogle,[id^="google_ads"],[id^="div-gpt-ad"],[class*="adsbygoogle"],iframe[src*="doubleclick"],iframe[src*="googlesyndication"],[aria-label="Advertisement"],[data-ad-slot],.ad-banner,.ad-container,.ads-container,.advert,.sponsored-ad,#ad-banner{display:none!important}';
(document.head||document.documentElement).appendChild(s)})();"""
}
