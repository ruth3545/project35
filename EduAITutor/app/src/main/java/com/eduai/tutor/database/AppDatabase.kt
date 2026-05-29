package com.eduai.tutor.database

import androidx.room.Database
import androidx.room.RoomDatabase
import com.eduai.tutor.models.*

@Database(
    entities = [
        LessonEntity::class,
        ProgressEntity::class,
        NoteEntity::class,
        CompilerHistoryEntity::class,
        AISessionEntity::class,
        UserStatsEntity::class,
        DownloadedLessonEntity::class
    ],
    version = 1,
    exportSchema = true
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun lessonDao(): LessonDao
    abstract fun progressDao(): ProgressDao
    abstract fun noteDao(): NoteDao
    abstract fun compilerHistoryDao(): CompilerHistoryDao
    abstract fun aiSessionDao(): AISessionDao
    abstract fun userStatsDao(): UserStatsDao
    abstract fun downloadedLessonDao(): DownloadedLessonDao
}
