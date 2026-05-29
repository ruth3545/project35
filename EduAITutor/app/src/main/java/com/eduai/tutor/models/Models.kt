package com.eduai.tutor.models

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.google.gson.annotations.SerializedName
import java.io.Serializable

// API Response Models
data class LoginRequest(
    val email: String,
    val password: String
)

data class RegisterRequest(
    val email: String,
    val password: String,
    val name: String
)

data class AuthResponse(
    val success: Boolean,
    val message: String,
    val token: String? = null,
    val user: UserData? = null
)

data class UserData(
    val id: String,
    val email: String,
    val name: String,
    val isPremium: Boolean,
    val premiumExpiry: Long? = null,
    val createdAt: Long? = null
) : Serializable

data class LessonData(
    val id: String,
    val courseId: String,
    val title: String,
    val explanation: String,
    val codeExample: String,
    val exercise: String,
    val resources: List<String> = emptyList(),
    val difficulty: String = "beginner",
    val order: Int
) : Serializable

data class ProgressData(
    val userId: String,
    val lessonId: String,
    val completed: Boolean,
    val attempts: Int,
    val lastAttemptTime: Long,
    val score: Int? = null
) : Serializable

data class AIResponse(
    val success: Boolean,
    val message: String,
    val response: String? = null,
    val timestamp: Long? = null
) : Serializable

data class CompilerOutput(
    val success: Boolean,
    val output: String,
    val error: String? = null,
    val executionTime: Long
) : Serializable

data class SyncData(
    val progress: List<ProgressData>,
    val notes: List<String>,
    val compilerHistory: List<String>,
    val timestamp: Long
) : Serializable

// Room Entities
@Entity(tableName = "lessons")
data class LessonEntity(
    @PrimaryKey
    val id: String,
    val courseId: String,
    val title: String,
    val explanation: String,
    val codeExample: String,
    val exercise: String,
    val resources: String, // JSON string
    val difficulty: String,
    val lessonOrder: Int,
    val downloadedAt: Long? = null
)

@Entity(tableName = "progress")
data class ProgressEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val userId: String,
    val lessonId: String,
    val completed: Boolean,
    val attempts: Int,
    val lastAttemptTime: Long,
    val score: Int? = null,
    val syncedToCloud: Boolean = false
)

@Entity(tableName = "notes")
data class NoteEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val lessonId: String,
    val userId: String,
    val content: String,
    val createdAt: Long,
    val updatedAt: Long,
    val syncedToCloud: Boolean = false
)

@Entity(tableName = "compiler_history")
data class CompilerHistoryEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val userId: String,
    val code: String,
    val output: String,
    val error: String? = null,
    val language: String = "python",
    val executedAt: Long,
    val syncedToCloud: Boolean = false
)

@Entity(tableName = "ai_sessions")
data class AISessionEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val userId: String,
    val lessonId: String,
    val question: String,
    val response: String,
    val questionsAskedToday: Int,
    val createdAt: Long,
    val syncedToCloud: Boolean = false
)

@Entity(tableName = "user_stats")
data class UserStatsEntity(
    @PrimaryKey
    val userId: String,
    val totalLessonsCompleted: Int = 0,
    val totalExercisesAttempted: Int = 0,
    val totalExercisesPassed: Int = 0,
    val studyStreakDays: Int = 0,
    val lastStudyDate: Long = 0,
    val totalTimeSpent: Long = 0, // in seconds
    val aiQuestionsAsked: Int = 0,
    val lastUpdated: Long = System.currentTimeMillis()
)

@Entity(tableName = "downloaded_lessons")
data class DownloadedLessonEntity(
    @PrimaryKey
    val lessonId: String,
    val userId: String,
    val downloadedAt: Long,
    val size: Long,
    val isAvailableOffline: Boolean = true
)
