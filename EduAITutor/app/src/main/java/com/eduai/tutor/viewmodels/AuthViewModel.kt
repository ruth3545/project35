package com.eduai.tutor.viewmodels

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.eduai.tutor.api.AuthService
import com.eduai.tutor.models.LoginRequest
import com.eduai.tutor.models.RegisterRequest
import com.eduai.tutor.models.UserData
import com.eduai.tutor.utils.SecurePreferences
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.launch
import timber.log.Timber
import javax.inject.Inject

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val authService: AuthService
) : ViewModel() {

    private val _authState = MutableLiveData<AuthState>()
    val authState: LiveData<AuthState> = _authState

    private val _userData = MutableLiveData<UserData>()
    val userData: LiveData<UserData> = _userData

    sealed class AuthState {
        object Idle : AuthState()
        object Loading : AuthState()
        data class Success(val message: String) : AuthState()
        data class Error(val error: String) : AuthState()
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            try {
                _authState.value = AuthState.Loading
                val response = authService.login(LoginRequest(email, password))

                if (response.success && response.token != null) {
                    SecurePreferences.saveToken(response.token)
                    response.user?.let {
                        SecurePreferences.saveUserId(it.id)
                        SecurePreferences.saveUserEmail(it.email)
                        SecurePreferences.savePremiumStatus(it.isPremium)
                        _userData.value = it
                    }
                    _authState.value = AuthState.Success(response.message)
                } else {
                    _authState.value = AuthState.Error(response.message)
                }
            } catch (e: Exception) {
                Timber.e(e, "Login error")
                _authState.value = AuthState.Error(e.message ?: "Unknown error")
            }
        }
    }

    fun register(email: String, password: String, name: String) {
        viewModelScope.launch {
            try {
                _authState.value = AuthState.Loading
                val response = authService.register(RegisterRequest(email, password, name))

                if (response.success) {
                    _authState.value = AuthState.Success("Registration successful. Please login.")
                } else {
                    _authState.value = AuthState.Error(response.message)
                }
            } catch (e: Exception) {
                Timber.e(e, "Registration error")
                _authState.value = AuthState.Error(e.message ?: "Unknown error")
            }
        }
    }

    fun logout() {
        SecurePreferences.clear()
        _authState.value = AuthState.Idle
        _userData.value = null
    }
}
