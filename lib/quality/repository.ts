import "server-only"
import { desc } from "drizzle-orm"
import { db } from "@/lib/db"
import { qualityTestRuns } from "@/lib/db/schema"
import { withTransientDatabaseRead } from "@/lib/db/reliability"

export async function listQualityTestRuns() {
  return withTransientDatabaseRead("quality-test-history", () =>
    db.select().from(qualityTestRuns).orderBy(desc(qualityTestRuns.finishedAt)).limit(30),
  )
}
