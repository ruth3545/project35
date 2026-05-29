package com.eduai.tutor.activities

import android.content.Intent
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import com.eduai.tutor.R
import com.eduai.tutor.api.AIService
import com.eduai.tutor.api.LessonService
import com.eduai.tutor.models.AIContextRequest
import com.eduai.tutor.models.LessonData
import com.eduai.tutor.utils.SecurePreferences
import com.google.android.material.appbar.MaterialToolbar
import com.google.android.material.button.MaterialButton
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

@AndroidEntryPoint
class LessonActivity : AppCompatActivity() {
    companion object {
        const val EXTRA_COURSE_ID = "extra_course_id"
        const val EXTRA_COURSE_TITLE = "extra_course_title"
    }

    @Inject
    lateinit var lessonService: LessonService

    @Inject
    lateinit var aiService: AIService

    private lateinit var lessonToolbar: MaterialToolbar
    private lateinit var lessonNumber: TextView
    private lateinit var progressBar: ProgressBar
    private lateinit var lessonTitle: TextView
    private lateinit var lessonExplanation: TextView
    private lateinit var lessonCode: TextView
    private lateinit var lessonExercise: TextView
    private lateinit var aiMessages: LinearLayout
    private lateinit var aiPrompt: EditText
    private lateinit var sendAiBtn: Button
    private lateinit var openCompilerBtn: Button
    private lateinit var askAiBtn: Button
    private lateinit var nextBtn: Button
    private lateinit var aiScrollView: ScrollView

    private var courseId: String = ""
    private var courseTitle: String = ""
    private var lessons: List<LessonData> = emptyList()
    private var activeLessonIndex = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_lesson)
        SecurePreferences.init(this)

        lessonToolbar = findViewById(R.id.lesson_toolbar)
        lessonToolbar.setNavigationOnClickListener { finish() }

        lessonNumber = findViewById(R.id.lesson_number)
        progressBar = findViewById(R.id.progress_bar)
        lessonTitle = findViewById(R.id.lesson_title)
        lessonExplanation = findViewById(R.id.lesson_explanation)
        lessonCode = findViewById(R.id.lesson_code)
        lessonExercise = findViewById(R.id.lesson_exercise)
        aiMessages = findViewById(R.id.ai_messages)
        aiPrompt = findViewById(R.id.ai_prompt)
        sendAiBtn = findViewById(R.id.send_ai_btn)
        openCompilerBtn = findViewById(R.id.open_compiler_btn)
        askAiBtn = findViewById(R.id.ask_ai_btn)
        nextBtn = findViewById(R.id.next_btn)
        aiScrollView = findViewById(R.id.ai_scroll_view)

        courseId = intent.getStringExtra(EXTRA_COURSE_ID).orEmpty()
        courseTitle = intent.getStringExtra(EXTRA_COURSE_TITLE).orEmpty()
        lessonToolbar.title = courseTitle.ifBlank { getString(R.string.lesson_title) }

        if (courseId.isBlank()) {
            Toast.makeText(this, "Missing course selection", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        sendAiBtn.setOnClickListener { askMentor() }
        askAiBtn.setOnClickListener { aiPrompt.requestFocus() }
        openCompilerBtn.setOnClickListener { openCompiler() }
        nextBtn.setOnClickListener { moveToNextLesson() }

        loadLessons()
    }

    private fun loadLessons() {
        lifecycleScope.launch {
            try {
                val response = lessonService.getLessonsByCourse(courseId)
                lessons = response.data
                if (lessons.isEmpty()) {
                    showError("No lessons were found for this course.")
                    return@launch
                }
                progressBar.max = lessons.size
                updateLessonView()
            } catch (error: Exception) {
                showError("Unable to load lessons: ${error.message}")
            }
        }
    }

    private fun updateLessonView() {
        val lesson = lessons[activeLessonIndex]
        lessonNumber.text = getString(R.string.lesson_title)
        lessonTitle.text = lesson.title
        lessonExplanation.text = lesson.explanation
        lessonCode.text = lesson.codeExample
        lessonExercise.text = lesson.exercise
        progressBar.progress = activeLessonIndex + 1
        lessonNumber.text = getString(R.string.lesson_number_label, activeLessonIndex + 1, lessons.size)
    }

    private fun askMentor() {
        val question = aiPrompt.text?.toString()?.trim().orEmpty()
        val lesson = lessons.getOrNull(activeLessonIndex)

        if (question.isBlank()) {
            Toast.makeText(this, "Type a question for the AI mentor.", Toast.LENGTH_SHORT).show()
            return
        }

        lesson?.let {
            addMessage(question, true)
            aiPrompt.setText("")

            lifecycleScope.launch {
                try {
                    val request = AIContextRequest(
                        userId = SecurePreferences.getUserId().orEmpty(),
                        courseId = it.courseId,
                        lessonId = it.id,
                        lessonTitle = it.title,
                        currentExercise = it.exercise,
                        compilerErrors = emptyList(),
                        completedLessons = emptyList(),
                        weakTopics = emptyList(),
                        timeSpent = 0,
                        question = question
                    )
                    val response = aiService.askMentor(request)
                    val answer = response.response.orEmpty().ifBlank { "The AI did not return an answer yet." }
                    addMessage(answer, false)
                } catch (error: Exception) {
                    addMessage("AI request failed: ${error.message}", false)
                }
            }
        }
    }

    private fun addMessage(message: String, isUser: Boolean) {
        val bubble = TextView(this).apply {
            text = message
            setTextColor(ContextCompat.getColor(context, if (isUser) R.color.on_primary else R.color.on_surface))
            textSize = resources.getDimension(R.dimen.text_body)
            setPadding(
                resources.getDimensionPixelSize(R.dimen.dp_12),
                resources.getDimensionPixelSize(R.dimen.dp_10),
                resources.getDimensionPixelSize(R.dimen.dp_12),
                resources.getDimensionPixelSize(R.dimen.dp_10)
            )
            setBackgroundColor(ContextCompat.getColor(context, if (isUser) R.color.primary else R.color.surface_dim))
        }

        val params = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            topMargin = resources.getDimensionPixelSize(R.dimen.dp_8)
            gravity = if (isUser) Gravity.END else Gravity.START
        }

        aiMessages.addView(bubble, params)
        aiScrollView.post { aiScrollView.fullScroll(View.FOCUS_DOWN) }
    }

    private fun openCompiler() {
        val lesson = lessons.getOrNull(activeLessonIndex)
        val intent = Intent(this, CompilerActivity::class.java).apply {
            putExtra(CompilerActivity.EXTRA_INITIAL_CODE, lesson?.codeExample ?: getString(R.string.placeholder_code))
        }
        startActivity(intent)
    }

    private fun moveToNextLesson() {
        if (activeLessonIndex + 1 >= lessons.size) {
            Toast.makeText(this, "You have reached the last lesson in this course.", Toast.LENGTH_SHORT).show()
            return
        }
        activeLessonIndex++
        updateLessonView()
    }

    private fun showError(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }
}
