package com.eduai.tutor.repository

import com.eduai.tutor.api.*
import com.eduai.tutor.database.*
import com.eduai.tutor.models.*
import com.eduai.tutor.utils.NetworkUtils
import android.content.Context
import timber.log.Timber

class LessonRepository(
    private val lessonService: LessonService,
    private val lessonDao: LessonDao,
    private val context: Context
) {
    suspend fun getLessonsByCourse(courseId: String): List<LessonEntity> {
        return try {
            if (NetworkUtils.isConnected(context)) {
                val response = lessonService.getLessonsByCourse(courseId)
                val entities = response.data.map { lesson ->
                    LessonEntity(
                        id = lesson.id,
                        courseId = lesson.courseId,
                        title = lesson.title,
                        explanation = lesson.explanation,
                        codeExample = lesson.codeExample,
                        exercise = lesson.exercise,
                        resources = com.google.gson.Gson().toJson(lesson.resources),
                        difficulty = lesson.difficulty,
                        lessonOrder = lesson.order
                    )
                }
                lessonDao.insertLessons(entities)
                entities
            } else {
                lessonDao.getLessonsByCourse(courseId)
            }
        } catch (e: Exception) {
            Timber.e(e, "Error fetching lessons for course: $courseId")
            lessonDao.getLessonsByCourse(courseId)
        }
    }

    suspend fun getLesson(lessonId: String): LessonEntity? {
        return try {
            if (NetworkUtils.isConnected(context)) {
                val lessonData = lessonService.getLesson(lessonId)
                val entity = LessonEntity(
                    id = lessonData.id,
                    courseId = lessonData.courseId,
                    title = lessonData.title,
                    explanation = lessonData.explanation,
                    codeExample = lessonData.codeExample,
                    exercise = lessonData.exercise,
                    resources = com.google.gson.Gson().toJson(lessonData.resources),
                    difficulty = lessonData.difficulty,
                    lessonOrder = lessonData.order
                )
                lessonDao.insertLesson(entity)
                entity
            } else {
                lessonDao.getLessonById(lessonId)
            }
        } catch (e: Exception) {
            Timber.e(e, "Error fetching lesson: $lessonId")
            lessonDao.getLessonById(lessonId)
        }
    }
}
