package com.eduai.tutor.api

import com.eduai.tutor.models.*
import retrofit2.http.*

interface AuthService {
    @POST("auth/login")
    suspend fun login(@Body request: LoginRequest): AuthResponse

    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): AuthResponse

    @POST("auth/refresh-token")
    suspend fun refreshToken(): AuthResponse
}

interface LessonService {
    @GET("lessons/{courseId}")
    suspend fun getLessonsByCourse(@Path("courseId") courseId: String): LessonResponse

    @GET("lessons/detail/{lessonId}")
    suspend fun getLesson(@Path("lessonId") lessonId: String): LessonData

    @GET("lessons")
    suspend fun getAllLessons(): List<LessonData>
}

interface ProgressService {
    @POST("progress/sync")
    suspend fun syncProgress(
        @Body progress: List<ProgressData>
    ): SyncResponse

    @GET("progress")
    suspend fun getUserProgress(): List<ProgressData>

    @POST("progress")
    suspend fun updateProgress(
        @Body progress: ProgressData
    ): ApiResponse
}

interface AIService {
    @POST("ai/mentor")
    suspend fun askMentor(
        @Body request: AIContextRequest
    ): AIResponse

    @POST("ai/summarize")
    suspend fun summarizeLesson(
        @Body request: SummarizeRequest
    ): AIResponse
}

interface CompilerService {
    @POST("compiler/execute")
    suspend fun executeCode(
        @Body request: CodeExecutionRequest
    ): CompilerOutput
}

interface SubscriptionService {
    @GET("subscription/status")
    suspend fun getSubscriptionStatus(): SubscriptionStatus

    @POST("subscription/validate-purchase")
    suspend fun validatePurchase(
        @Body request: PurchaseValidationRequest
    ): ApiResponse
}

// Request/Response Models
data class LessonResponse(
    val success: Boolean,
    val data: List<LessonData>,
    val total: Int
)

data class AIContextRequest(
    val userId: String,
    val courseId: String,
    val lessonId: String,
    val lessonTitle: String,
    val currentExercise: String?,
    val compilerErrors: List<String>,
    val completedLessons: List<String>,
    val weakTopics: List<String>,
    val timeSpent: Int,
    val question: String
)

data class SummarizeRequest(
    val userId: String,
    val lessonId: String,
    val lessonTitle: String,
    val timeSpent: Int,
    val exercisesPassed: Int,
    val exercisesFailed: Int
)

data class CodeExecutionRequest(
    val code: String,
    val language: String = "python"
)

data class SubscriptionStatus(
    val userId: String,
    val isPremium: Boolean,
    val expiryDate: Long?,
    val plan: String?
)

data class PurchaseValidationRequest(
    val packageName: String,
    val productId: String,
    val purchaseToken: String,
    val signature: String
)

data class ApiResponse(
    val success: Boolean,
    val message: String
)

data class SyncResponse(
    val success: Boolean,
    val message: String,
    val syncedCount: Int
)
