package com.eduai.tutor.activities

import android.content.Intent
import android.os.Bundle
import android.widget.TextView
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import com.eduai.tutor.R
import com.eduai.tutor.utils.SecurePreferences
import com.eduai.tutor.viewmodels.AuthViewModel
import com.google.android.material.appbar.MaterialToolbar
import com.google.android.material.button.MaterialButton
import com.google.android.material.textfield.TextInputEditText
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class LoginActivity : AppCompatActivity() {
    private val authViewModel: AuthViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_login)
        SecurePreferences.init(this)

        val toolbar = findViewById<MaterialToolbar>(R.id.login_toolbar)
        toolbar.setNavigationOnClickListener { finish() }

        val emailInput = findViewById<TextInputEditText>(R.id.email_input)
        val passwordInput = findViewById<TextInputEditText>(R.id.password_input)
        val loginButton = findViewById<MaterialButton>(R.id.login_btn)
        val registerLink = findViewById<TextView>(R.id.register_link)

        if (!SecurePreferences.getToken().isNullOrBlank()) {
            navigateToMain()
            return
        }

        authViewModel.authState.observe(this) { state ->
            when (state) {
                is AuthViewModel.AuthState.Loading -> {
                    loginButton.isEnabled = false
                }
                is AuthViewModel.AuthState.Success -> {
                    loginButton.isEnabled = true
                    Toast.makeText(this, state.message, Toast.LENGTH_SHORT).show()
                    navigateToMain()
                }
                is AuthViewModel.AuthState.Error -> {
                    loginButton.isEnabled = true
                    Toast.makeText(this, state.error, Toast.LENGTH_LONG).show()
                }
                else -> Unit
            }
        }

        loginButton.setOnClickListener {
            val email = emailInput.text?.toString()?.trim().orEmpty()
            val password = passwordInput.text?.toString().orEmpty()

            if (email.isBlank() || password.isBlank()) {
                Toast.makeText(this, getString(R.string.error_network), Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            authViewModel.login(email, password)
        }

        registerLink.setOnClickListener {
            startActivity(Intent(this, RegisterActivity::class.java))
        }
    }

    private fun navigateToMain() {
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }
}
