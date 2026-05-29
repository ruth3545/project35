package com.eduai.tutor.activities

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.eduai.tutor.R
import com.eduai.tutor.compiler.PythonExecutor
import com.google.android.material.appbar.MaterialToolbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@AndroidEntryPoint
class CompilerActivity : AppCompatActivity() {
    companion object {
        const val EXTRA_INITIAL_CODE = "extra_initial_code"
    }

    private lateinit var codeInput: EditText
    private lateinit var consoleOutput: TextView
    private lateinit var toolbar: MaterialToolbar

    private val pythonExecutor by lazy { PythonExecutor(this) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_compiler)

        toolbar = findViewById(R.id.compiler_toolbar)
        toolbar.setNavigationOnClickListener { finish() }

        codeInput = findViewById(R.id.code_input)
        consoleOutput = findViewById(R.id.console_output)
        val runButton = findViewById<Button>(R.id.run_code_btn)
        val clearButton = findViewById<Button>(R.id.clear_code_btn)
        val closeButton = findViewById<Button>(R.id.close_compiler_btn)

        val initialCode = intent.getStringExtra(EXTRA_INITIAL_CODE)
            ?: getString(R.string.placeholder_code)
        codeInput.setText(initialCode)

        runButton.setOnClickListener { executeCode() }
        clearButton.setOnClickListener { codeInput.setText("") }
        closeButton.setOnClickListener { finish() }
    }

    private fun executeCode() {
        val code = codeInput.text?.toString().orEmpty()
        if (code.isBlank()) {
            Toast.makeText(this, "Enter Python code to run.", Toast.LENGTH_SHORT).show()
            return
        }

        consoleOutput.text = getString(R.string.loading)

        lifecycleScope.launch(Dispatchers.Default) {
            val result = pythonExecutor.executeCode(code)
            withContext(Dispatchers.Main) {
                consoleOutput.text = if (result.success) {
                    if (result.output.isBlank()) {
                        "Execution finished successfully"
                    } else {
                        result.output
                    }
                } else {
                    "Error: ${result.error}"
                }
            }
        }
    }
}
