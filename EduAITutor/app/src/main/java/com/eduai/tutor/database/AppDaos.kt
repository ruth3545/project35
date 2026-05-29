package com.eduai.tutor.database

import androidx.room.*
import com.eduai.tutor.models.*

@Dao
interface LessonDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLesson(lesson: LessonEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLessons(lessons: List<LessonEntity>)

    @Query("SELECT * FROM lessons WHERE id = :lessonId")
    suspend fun getLessonById(lessonId: String): LessonEntity?

    @Query("SELECT * FROM lessons WHERE courseId = :courseId ORDER BY lessonOrder ASC")
    suspend fun getLessonsByCourse(courseId: String): List<LessonEntity>

    @Query("SELECT * FROM lessons ORDER BY lessonOrder ASC LIMIT :limit")
    suspend fun getRecentLessons(limit: Int = 10): List<LessonEntity>

    @Delete
    suspend fun deleteLesson(lesson: LessonEntity)
}

@Dao
interface ProgressDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProgress(progress: ProgressEntity)

    @Query("SELECT * FROM progress WHERE userId = :userId AND lessonId = :lessonId")
    suspend fun getProgress(userId: String, lessonId: String): ProgressEntity?

    @Query("SELECT * FROM progress WHERE userId = :userId")
    suspend fun getUserProgress(userId: String): List<ProgressEntity>

    @Query("SELECT COUNT(*) FROM progress WHERE userId = :userId AND completed = 1")
    suspend fun getCompletedLessonCount(userId: String): Int

    @Query("UPDATE progress SET syncedToCloud = 1 WHERE userId = :userId")
    suspend fun markAllAsSynced(userId: String)
}

@Dao
interface NoteDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertNote(note: NoteEntity)

    @Query("SELECT * FROM notes WHERE lessonId = :lessonId AND userId = :userId ORDER BY updatedAt DESC")
    suspend fun getNotesByLesson(lessonId: String, userId: String): List<NoteEntity>

    @Query("SELECT * FROM notes WHERE userId = :userId ORDER BY updatedAt DESC")
    suspend fun getUserNotes(userId: String): List<NoteEntity>

    @Delete
    suspend fun deleteNote(note: NoteEntity)
}

@Dao
interface CompilerHistoryDao {
    @Insert
    suspend fun insertHistory(history: CompilerHistoryEntity)

    @Query("SELECT * FROM compiler_history WHERE userId = :userId ORDER BY executedAt DESC LIMIT :limit")
    suspend fun getUserHistory(userId: String, limit: Int = 50): List<CompilerHistoryEntity>

    @Query("UPDATE compiler_history SET syncedToCloud = 1 WHERE userId = :userId")
    suspend fun markAllAsSynced(userId: String)
}

@Dao
interface AISessionDao {
    @Insert
    suspend fun insertSession(session: AISessionEntity)

    @Query("SELECT COUNT(*) FROM ai_sessions WHERE userId = :userId AND DATE(createdAt/1000, 'unixepoch') = DATE('now')")
    suspend fun getTodaySessionCount(userId: String): Int

    @Query("SELECT * FROM ai_sessions WHERE userId = :userId ORDER BY createdAt DESC LIMIT :limit")
    suspend fun getUserSessions(userId: String, limit: Int = 100): List<AISessionEntity>
}

@Dao
interface UserStatsDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertStats(stats: UserStatsEntity)

    @Query("SELECT * FROM user_stats WHERE userId = :userId")
    suspend fun getUserStats(userId: String): UserStatsEntity?

    @Update
    suspend fun updateStats(stats: UserStatsEntity)
}

@Dao
interface DownloadedLessonDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDownload(download: DownloadedLessonEntity)

    @Query("SELECT * FROM downloaded_lessons WHERE userId = :userId ORDER BY downloadedAt DESC")
    suspend fun getUserDownloads(userId: String): List<DownloadedLessonEntity>

    @Query("SELECT EXISTS(SELECT 1 FROM downloaded_lessons WHERE lessonId = :lessonId AND userId = :userId)")
    suspend fun isLessonDownloaded(lessonId: String, userId: String): Boolean
}
