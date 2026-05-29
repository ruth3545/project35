package com.eduai.tutor.utils

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

object SecurePreferences {
    private lateinit var preferences: SharedPreferences

    fun init(context: Context) {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

        preferences = EncryptedSharedPreferences.create(
            context,
            "secure_prefs",
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun saveToken(token: String) {
        preferences.edit().putString("auth_token", token).apply()
    }

    fun getToken(): String? {
        return preferences.getString("auth_token", null)
    }

    fun clearToken() {
        preferences.edit().remove("auth_token").apply()
    }

    fun saveUserId(userId: String) {
        preferences.edit().putString("user_id", userId).apply()
    }

    fun getUserId(): String? {
        return preferences.getString("user_id", null)
    }

    fun saveUserEmail(email: String) {
        preferences.edit().putString("user_email", email).apply()
    }

    fun getUserEmail(): String? {
        return preferences.getString("user_email", null)
    }

    fun savePremiumStatus(isPremium: Boolean) {
        preferences.edit().putBoolean("is_premium", isPremium).apply()
    }

    fun isPremium(): Boolean {
        return preferences.getBoolean("is_premium", false)
    }

    fun clear() {
        preferences.edit().clear().apply()
    }
}
