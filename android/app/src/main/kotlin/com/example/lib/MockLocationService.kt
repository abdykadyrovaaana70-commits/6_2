package com.example.mockgps

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.location.Criteria
import android.location.Location
import android.location.LocationManager
import android.location.provider.ProviderProperties
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.SystemClock

class MockLocationService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private lateinit var locationManager: LocationManager
    private val activeProviders = linkedSetOf<String>()
    private var latitude = 0.0
    private var longitude = 0.0
    private var accuracy = 5f
    private var speed = 0f
    private var bearing = 0f
    private var intervalMs = 1000L

    private val tick = object : Runnable {
        override fun run() {
            val errors = mutableListOf<String>()
            activeProviders.forEach { provider ->
                runCatching { pushLocation(provider) }
                    .onFailure { errors.add("$provider: ${it.message ?: it.javaClass.simpleName}") }
            }

            pushCount += 1
            lastError = errors.takeIf { it.isNotEmpty() }?.joinToString("; ")
            handler.postDelayed(this, intervalMs)
        }
    }

    override fun onCreate() {
        super.onCreate()
        locationManager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopMocking()
                stopSelf()
                return START_NOT_STICKY
            }

            ACTION_START -> {
                latitude = intent.getDoubleExtra(EXTRA_LATITUDE, latitude)
                longitude = intent.getDoubleExtra(EXTRA_LONGITUDE, longitude)
                accuracy = intent.getFloatExtra(EXTRA_ACCURACY, accuracy).coerceAtLeast(1f)
                speed = intent.getFloatExtra(EXTRA_SPEED, speed).coerceAtLeast(0f)
                bearing = intent.getFloatExtra(EXTRA_BEARING, bearing)
                intervalMs = intent.getLongExtra(EXTRA_INTERVAL_MS, intervalMs).coerceAtLeast(250L)

                try {
                    startAsForeground()
                    activeProviders.clear()
                    startProvider(LocationManager.GPS_PROVIDER)
                    startProvider(LocationManager.NETWORK_PROVIDER)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        startProvider(LocationManager.FUSED_PROVIDER)
                    } else {
                        startProvider("fused")
                    }

                    if (activeProviders.isEmpty()) {
                        error("No mock provider could be started. Select Mock GPS as mock-location app.")
                    }

                    isRunning = true
                    lastError = null
                    lastActiveProviders = activeProviders.joinToString(", ")
                    handler.removeCallbacks(tick)
                    tick.run()
                } catch (error: Throwable) {
                    isRunning = false
                    lastError = error.message ?: error.javaClass.simpleName
                    stopSelf()
                }
            }
        }
        return START_STICKY
    }

    override fun onDestroy() {
        stopMocking()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun startAsForeground() {
        val notification = buildNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION,
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun buildNotification(): Notification {
        val openIntent = Intent(this, MainActivity::class.java)
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        val pendingIntent = PendingIntent.getActivity(this, 0, openIntent, flags)

        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(this, CHANNEL_ID)
        } else {
            @Suppress("DEPRECATION")
            Notification.Builder(this)
        }

        return builder
            .setContentTitle("Mock GPS running")
            .setContentText(
                "%.6f, %.6f via %s".format(
                    latitude,
                    longitude,
                    lastActiveProviders.ifBlank { "provider" },
                ),
            )
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Mock GPS",
                NotificationManager.IMPORTANCE_LOW,
            )
            manager.createNotificationChannel(channel)
        }
    }

    private fun startProvider(provider: String) {
        runCatching {
            ensureProvider(provider)
            activeProviders.add(provider)
        }.onFailure { error ->
            lastError = "$provider: ${error.message ?: error.javaClass.simpleName}"
        }
    }

    private fun ensureProvider(provider: String) {
        runCatching { locationManager.removeTestProvider(provider) }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            locationManager.addTestProvider(
                provider,
                ProviderProperties.Builder()
                    .setAccuracy(ProviderProperties.ACCURACY_FINE)
                    .setPowerUsage(ProviderProperties.POWER_USAGE_LOW)
                    .build(),
            )
        } else {
            @Suppress("DEPRECATION")
            locationManager.addTestProvider(
                provider,
                false,
                false,
                false,
                false,
                true,
                true,
                true,
                Criteria.POWER_LOW,
                Criteria.ACCURACY_FINE,
            )
        }
        locationManager.setTestProviderEnabled(provider, true)
    }

    private fun pushLocation(provider: String) {
        val location = Location(provider).apply {
            latitude = this@MockLocationService.latitude
            longitude = this@MockLocationService.longitude
            accuracy = this@MockLocationService.accuracy
            speed = this@MockLocationService.speed
            bearing = this@MockLocationService.bearing
            time = System.currentTimeMillis()
            elapsedRealtimeNanos = SystemClock.elapsedRealtimeNanos()
        }
        locationManager.setTestProviderLocation(provider, location)
    }

    private fun stopMocking() {
        handler.removeCallbacks(tick)
        activeProviders.forEach { provider ->
            runCatching { locationManager.removeTestProvider(provider) }
        }
        activeProviders.clear()
        isRunning = false
        lastActiveProviders = ""
    }

    companion object {
        const val ACTION_START = "com.example.mockgps.START_MOCK_LOCATION"
        const val ACTION_STOP = "com.example.mockgps.STOP_MOCK_LOCATION"
        const val EXTRA_LATITUDE = "latitude"
        const val EXTRA_LONGITUDE = "longitude"
        const val EXTRA_ACCURACY = "accuracy"
        const val EXTRA_SPEED = "speed"
        const val EXTRA_BEARING = "bearing"
        const val EXTRA_INTERVAL_MS = "intervalMs"

        private const val CHANNEL_ID = "mock_gps_service"
        private const val NOTIFICATION_ID = 2001

        @Volatile
        var isRunning: Boolean = false

        @Volatile
        var lastError: String? = null

        @Volatile
        var lastActiveProviders: String = ""

        @Volatile
        var pushCount: Long = 0
    }
}
