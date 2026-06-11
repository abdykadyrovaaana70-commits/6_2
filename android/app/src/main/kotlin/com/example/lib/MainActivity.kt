package com.example.mockgps

import android.Manifest
import android.app.Activity
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var statusText: TextView
    private lateinit var messageText: TextView
    private lateinit var latitudeInput: EditText
    private lateinit var longitudeInput: EditText
    private lateinit var accuracyInput: EditText
    private lateinit var speedInput: EditText
    private lateinit var bearingInput: EditText
    private lateinit var startButton: Button
    private lateinit var stopButton: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(buildContentView())
    }

    override fun onResume() {
        super.onResume()
        refreshStatus()
    }

    private fun buildContentView(): View {
        val scrollView = ScrollView(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(18), dp(20), dp(24))
            setBackgroundColor(Color.rgb(246, 247, 249))
        }

        scrollView.addView(
            root,
            ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            ),
        )

        root.addView(
            TextView(this).apply {
                text = "Mock GPS"
                textSize = 28f
                setTextColor(Color.rgb(15, 23, 42))
                setTypeface(typeface, android.graphics.Typeface.BOLD)
            },
        )

        root.addView(
            TextView(this).apply {
                text = "Фиктивная геолокация Android для тестирования приложений на телефоне."
                textSize = 15f
                setTextColor(Color.rgb(71, 85, 105))
                setPadding(0, dp(6), 0, dp(16))
            },
        )

        statusText = TextView(this).apply {
            textSize = 15f
            setTextColor(Color.rgb(15, 23, 42))
        }
        messageText = TextView(this).apply {
            textSize = 14f
            setTextColor(Color.rgb(71, 85, 105))
            setPadding(0, dp(8), 0, 0)
        }
        root.addView(card(statusText, messageText))

        latitudeInput = field("Широта", "43.238949")
        longitudeInput = field("Долгота", "76.889709")
        accuracyInput = field("Точность, м", "5")
        speedInput = field("Скорость, м/с", "0")
        bearingInput = field("Направление, градусы", "0")

        root.addView(
            card(
                label("Координаты", 18f, true),
                latitudeInput,
                longitudeInput,
                accuracyInput,
                speedInput,
                bearingInput,
            ),
        )

        root.addView(button("Разрешить геолокацию") {
            requestLocationPermissions()
        })
        root.addView(button("Открыть настройки разработчика") {
            startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
        })
        root.addView(button("Обновить статус") {
            refreshStatus()
        })

        startButton = button("Запустить mock GPS") {
            startMockLocation()
        }
        stopButton = button("Остановить") {
            stopMockLocation()
        }
        root.addView(startButton)
        root.addView(stopButton)

        return scrollView
    }

    private fun startMockLocation() {
        if (!isMockLocationApp()) {
            showMessage(
                "Сначала выберите Mock GPS: Настройки -> Для разработчиков -> " +
                    "Приложение для фиктивных местоположений.",
            )
            refreshStatus()
            return
        }

        val latitude = latitudeInput.doubleValue()
        val longitude = longitudeInput.doubleValue()
        if (latitude == null || longitude == null) {
            showMessage("Введите корректные координаты.")
            return
        }

        val intent = Intent(this, MockLocationService::class.java).apply {
            action = MockLocationService.ACTION_START
            putExtra(MockLocationService.EXTRA_LATITUDE, latitude)
            putExtra(MockLocationService.EXTRA_LONGITUDE, longitude)
            putExtra(MockLocationService.EXTRA_ACCURACY, accuracyInput.doubleValue()?.toFloat() ?: 5f)
            putExtra(MockLocationService.EXTRA_SPEED, speedInput.doubleValue()?.toFloat() ?: 0f)
            putExtra(MockLocationService.EXTRA_BEARING, bearingInput.doubleValue()?.toFloat() ?: 0f)
            putExtra(MockLocationService.EXTRA_INTERVAL_MS, 1000L)
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(intent)
        } else {
            startService(intent)
        }
        showMessage("Запуск выполнен. Откройте 2ГИС после появления уведомления Mock GPS.")
        refreshStatus()
    }

    private fun stopMockLocation() {
        startService(Intent(this, MockLocationService::class.java).apply {
            action = MockLocationService.ACTION_STOP
        })
        showMessage("Mock GPS остановлен.")
        refreshStatus()
    }

    private fun requestLocationPermissions() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val permissions = mutableListOf(Manifest.permission.ACCESS_FINE_LOCATION)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                permissions.add(Manifest.permission.POST_NOTIFICATIONS)
            }
            requestPermissions(permissions.toTypedArray(), REQUEST_PERMISSIONS)
        }
    }

    private fun refreshStatus() {
        val mockReady = isMockLocationApp()
        val running = MockLocationService.isRunning
        statusText.text = buildString {
            appendLine("Выбрано в фиктивных местоположениях: ${if (mockReady) "да" else "нет"}")
            append("Передача координат: ${if (running) "идёт" else "остановлена"}")
        }
        startButton.isEnabled = !running
        stopButton.isEnabled = running
        MockLocationService.lastError?.let { showMessage(it) }
    }

    private fun isMockLocationApp(): Boolean {
        if (!hasPermission(Manifest.permission.ACCESS_FINE_LOCATION)) return false

        val appOps = getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(
                AppOpsManager.OPSTR_MOCK_LOCATION,
                Process.myUid(),
                packageName,
            )
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_MOCK_LOCATION,
                Process.myUid(),
                packageName,
            )
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    private fun hasPermission(permission: String): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.M ||
            checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED
    }

    private fun showMessage(message: String) {
        messageText.text = message
    }

    private fun card(vararg children: View): View {
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(16))
            setBackgroundColor(Color.WHITE)
            elevation = dp(1).toFloat()
            val params = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            )
            params.setMargins(0, 0, 0, dp(14))
            layoutParams = params
            children.forEach { child ->
                addView(child)
            }
        }
    }

    private fun field(hint: String, value: String): EditText {
        return EditText(this).apply {
            setText(value)
            this.hint = hint
            inputType = InputType.TYPE_CLASS_NUMBER or
                InputType.TYPE_NUMBER_FLAG_DECIMAL or
                InputType.TYPE_NUMBER_FLAG_SIGNED
            setSingleLine(true)
            textSize = 16f
            val params = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            )
            params.setMargins(0, dp(8), 0, 0)
            layoutParams = params
        }
    }

    private fun button(text: String, onClick: () -> Unit): Button {
        return Button(this).apply {
            this.text = text
            isAllCaps = false
            gravity = Gravity.CENTER
            setOnClickListener { onClick() }
            val params = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
            )
            params.setMargins(0, 0, 0, dp(10))
            layoutParams = params
        }
    }

    private fun label(text: String, size: Float, bold: Boolean): TextView {
        return TextView(this).apply {
            this.text = text
            textSize = size
            setTextColor(Color.rgb(15, 23, 42))
            if (bold) setTypeface(typeface, android.graphics.Typeface.BOLD)
        }
    }

    private fun EditText.doubleValue(): Double? {
        return text.toString().replace(',', '.').toDoubleOrNull()
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }

    private companion object {
        const val REQUEST_PERMISSIONS = 42
    }
}
