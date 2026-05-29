package com.eduai.tutor.activities

import android.os.Bundle
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import com.eduai.tutor.R
import com.eduai.tutor.viewmodels.AuthViewModel
import com.google.android.material.appbar.MaterialToolbar
import com.google.android.material.button.MaterialButton
import com.google.android.material.textfield.TextInputEditText
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class RegisterActivity : AppCompatActivity() {
    private val authViewModel: AuthViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_register)

        val toolbar = findViewById<MaterialToolbar>(R.id.register_toolbar)
        toolbar.setNavigationOnClickListener { finish() }

        val nameInput = findViewById<TextInputEditText>(R.id.name_input)
        val emailInput = findViewById<TextInputEditText>(R.id.email_input)
        val passwordInput = findViewById<TextInputEditText>(R.id.password_input)
        val registerButton = findViewById<MaterialButton>(R.id.register_btn)

        authViewModel.authState.observe(this) { state ->
            when (state) {
                is AuthViewModel.AuthState.Loading -> registerButton.isEnabled = false
                is AuthViewModel.AuthState.Success -> {
                    registerButton.isEnabled = true
                    Toast.makeText(this, state.message, Toast.LENGTH_SHORT).show()
                    finish()
                }
                is AuthViewModel.AuthState.Error -> {
                    registerButton.isEnabled = true
                    Toast.makeText(this, state.error, Toast.LENGTH_LONG).show()
                }
                else -> Unit
            }
        }

        registerButton.setOnClickListener {
            val name = nameInput.text?.toString()?.trim().orEmpty()
            val email = emailInput.text?.toString()?.trim().orEmpty()
            val password = passwordInput.text?.toString().orEmpty()

            if (name.isBlank() || email.isBlank() || password.isBlank()) {
                Toast.makeText(this, "Please enter all fields", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            authViewModel.register(email, password, name)
        }
    }
}
