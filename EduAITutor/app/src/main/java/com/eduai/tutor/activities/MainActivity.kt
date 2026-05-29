package com.eduai.tutor.activities

import android.content.Intent
import android.os.Bundle
import android.view.Menu
import android.view.MenuItem
import android.view.ViewGroup
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.eduai.tutor.R
import com.eduai.tutor.utils.SecurePreferences
import com.google.android.material.appbar.MaterialToolbar
import com.google.android.material.card.MaterialCardView
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : AppCompatActivity() {
    private lateinit var coursesContainer: LinearLayout
    private lateinit var toolbar: MaterialToolbar

    private data class Course(val id: String, val title: String, val description: String)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        SecurePreferences.init(this)

        toolbar = findViewById(R.id.main_toolbar)
        setSupportActionBar(toolbar)
        supportActionBar?.setDisplayShowTitleEnabled(true)

        coursesContainer = findViewById(R.id.courses_container)

        if (SecurePreferences.getToken().isNullOrBlank()) {
            navigateToLogin()
            return
        }

        setupCourseCards()
    }

    override fun onCreateOptionsMenu(menu: Menu): Boolean {
        menuInflater.inflate(R.menu.menu_main, menu)
        return true
    }

    override fun onOptionsItemSelected(item: MenuItem): Boolean {
        return when (item.itemId) {
            R.id.action_logout -> {
                SecurePreferences.clear()
                navigateToLogin()
                true
            }
            else -> super.onOptionsItemSelected(item)
        }
    }

    private fun navigateToLogin() {
        startActivity(Intent(this, LoginActivity::class.java))
        finish()
    }

    private fun setupCourseCards() {
        val courses = listOf(
            Course(
                id = "python-basics",
                title = getString(R.string.python_basics),
                description = getString(R.string.python_desc)
            ),
            Course(
                id = "python-cybersecurity",
                title = getString(R.string.cybersecurity),
                description = getString(R.string.cybersecurity_desc)
            ),
            Course(
                id = "html-css",
                title = getString(R.string.html_css),
                description = getString(R.string.html_css_desc)
            )
        )

        coursesContainer.removeAllViews()

        val horizontalMargin = resources.getDimensionPixelSize(R.dimen.dp_0)
        val verticalMargin = resources.getDimensionPixelSize(R.dimen.dp_12)
        val cardRadius = resources.getDimension(R.dimen.corner_large)

        courses.forEach { course ->
            val card = MaterialCardView(this).apply {
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply {
                    setMargins(horizontalMargin, verticalMargin, horizontalMargin, verticalMargin)
                }
                setCardBackgroundColor(ContextCompat.getColor(context, R.color.surface))
                radius = cardRadius
                cardElevation = resources.getDimension(R.dimen.dp_2)
                setOnClickListener { openLesson(course) }
            }

            val cardContent = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(
                    resources.getDimensionPixelSize(R.dimen.dp_16),
                    resources.getDimensionPixelSize(R.dimen.dp_16),
                    resources.getDimensionPixelSize(R.dimen.dp_16),
                    resources.getDimensionPixelSize(R.dimen.dp_16)
                )
            }

            val titleView = TextView(this).apply {
                text = course.title
                setTextColor(ContextCompat.getColor(context, R.color.on_surface))
                textSize = resources.getDimension(R.dimen.text_title)
                setTypeface(typeface, android.graphics.Typeface.BOLD)
            }

            val descriptionView = TextView(this).apply {
                text = course.description
                setTextColor(ContextCompat.getColor(context, R.color.on_surface_variant))
                textSize = resources.getDimension(R.dimen.text_body)
                setPadding(0, resources.getDimensionPixelSize(R.dimen.dp_8), 0, 0)
            }

            cardContent.addView(titleView)
            cardContent.addView(descriptionView)
            card.addView(cardContent)
            coursesContainer.addView(card)
        }
    }

    private fun openLesson(course: Course) {
        val intent = Intent(this, LessonActivity::class.java).apply {
            putExtra(LessonActivity.EXTRA_COURSE_ID, course.id)
            putExtra(LessonActivity.EXTRA_COURSE_TITLE, course.title)
        }
        startActivity(intent)
    }
}
