package com.eduai.tutor.services

import android.content.Context
import androidx.work.*
import com.eduai.tutor.utils.NetworkUtils
import timber.log.Timber
import java.util.concurrent.TimeUnit

class SyncWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        return try {
            if (!NetworkUtils.isConnected(applicationContext)) {
                return Result.retry()
            }

            Timber.d("Sync worker running...")
            
            // Perform syncing operations here
            // - Sync progress
            // - Upload notes
            // - Sync compiler history
            // - etc.

            Result.success()
        } catch (e: Exception) {
            Timber.e(e, "Sync worker error")
            Result.retry()
        }
    }

    companion object {
        const val SYNC_WORK_TAG = "sync_work"

        fun scheduleSyncWork(context: Context) {
            val syncWork = PeriodicWorkRequestBuilder<SyncWorker>(
                15, TimeUnit.MINUTES
            )
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .setRequiresBatteryNotLow(true)
                        .build()
                )
                .addTag(SYNC_WORK_TAG)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                "background_sync",
                ExistingPeriodicWorkPolicy.KEEP,
                syncWork
            )
        }
    }
}
