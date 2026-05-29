package com.eduai.tutor

import android.app.Application
import com.chaquo.python.Python
import com.eduai.tutor.utils.SecurePreferences
import dagger.hilt.android.HiltAndroidApp
import timber.log.Timber

@HiltAndroidApp
class EduAIApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        SecurePreferences.init(this)
        
        if (BuildConfig.DEBUG) {
            Timber.plant(Timber.DebugTree())
        }

        // Initialize Chaquopy for Python execution
        initializePython()
    }

    private fun initializePython() {
        try {
            Python.start(com.chaquo.python.Android(this))
            Timber.d("Python initialized successfully")
        } catch (e: Exception) {
            Timber.e(e, "Failed to initialize Python")
        }
    }
}
