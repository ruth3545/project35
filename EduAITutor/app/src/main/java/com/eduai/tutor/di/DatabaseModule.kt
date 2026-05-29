package com.eduai.tutor.di

import android.content.Context
import androidx.room.Room
import com.eduai.tutor.database.*
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Singleton
    @Provides
    fun provideAppDatabase(
        @ApplicationContext context: Context
    ): AppDatabase {
        return Room.databaseBuilder(
            context,
            AppDatabase::class.java,
            "eduai_tutor.db"
        )
            .fallbackToDestructiveMigration()
            .build()
    }

    @Singleton
    @Provides
    fun provideLessonDao(db: AppDatabase): LessonDao = db.lessonDao()

    @Singleton
    @Provides
    fun provideProgressDao(db: AppDatabase): ProgressDao = db.progressDao()

    @Singleton
    @Provides
    fun provideNoteDao(db: AppDatabase): NoteDao = db.noteDao()

    @Singleton
    @Provides
    fun provideCompilerHistoryDao(db: AppDatabase): CompilerHistoryDao = db.compilerHistoryDao()

    @Singleton
    @Provides
    fun provideAISessionDao(db: AppDatabase): AISessionDao = db.aiSessionDao()

    @Singleton
    @Provides
    fun provideUserStatsDao(db: AppDatabase): UserStatsDao = db.userStatsDao()

    @Singleton
    @Provides
    fun provideDownloadedLessonDao(db: AppDatabase): DownloadedLessonDao = db.downloadedLessonDao()
}
