package com.eduai.tutor.compiler

import android.content.Context
import com.chaquo.python.Python
import timber.log.Timber

class PythonExecutor(private val context: Context) {
    private val python by lazy { Python.getInstance() }

    fun executeCode(code: String): ExecutionResult {
        return try {
            val startTime = System.currentTimeMillis()
            val sys = python.getModule("sys")
            val io = python.getModule("io")
            val buffer = io.callAttr("StringIO")

            sys.callAttr("__setattr__", "stdout", buffer)
            sys.callAttr("__setattr__", "stderr", buffer)

            python.getModule("__main__").callAttr("exec", code)

            val output = buffer.callAttr("getvalue").toString()
            val executionTime = System.currentTimeMillis() - startTime

            ExecutionResult(
                success = true,
                output = if (output.isBlank()) "Execution finished successfully" else output,
                error = null,
                executionTime = executionTime
            )
        } catch (e: Exception) {
            Timber.e(e, "Python execution error")
            ExecutionResult(
                success = false,
                output = "",
                error = e.message ?: "Unknown error",
                executionTime = 0
            )
        }
    }
}

data class ExecutionResult(
    val success: Boolean,
    val output: String,
    val error: String?,
    val executionTime: Long
)
